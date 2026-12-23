
import { Router } from "express";
import multer from "multer";
import { renderResume } from "../services/render.js";
import { z } from "zod";
import { validateBody } from "../middleware/validate.js";
import { Analysis } from "../models/Analysis.js";
import { analyseResume } from "../services/analyse.js";
import { rateLimit } from "express-rate-limit";
import { isValidObjectId } from "mongoose";
import { parseResume } from "../services/parse.js";
import { requireAuth } from "../middleware/auth.js";
import { Resume, Version } from "../models/Resume.js";
import { extractText } from "../services/pdf.js";

export const resumeRouter = Router();

resumeRouter.use(requireAuth);

resumeRouter.param("id", (_req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/.test(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single("resume");

resumeRouter.post(
  "/",
  (req, res, next) => {
    upload(req, res, (err) => {
      if (!err) return next();

      const tooBig = err?.code === "LIMIT_FILE_SIZE";

      res.status(tooBig ? 413 : 400).json({
        error: tooBig ? "File is larger than 5MB" : "Invalid upload"
      });
    });
  },
  async (req, res) => {
    const file = req.file;

    if (!file || file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      res.status(400).json({ error: "Please upload a PDF file" });
      return;
    }

    let extracted;

    try {
      extracted = await extractText(file.buffer);
    } catch {
      res.status(422).json({
        error: "Could not read this PDF. It may be damaged or password protected."
      });
      return;
    }

    if (extracted.scanned) {
      res.status(422).json({
        error: "This looks like a scanned PDF. Upload one with selectable text."
      });
      return;
    }

    const userId = res.locals.userId;
    const title = file.originalname.replace(/\.pdf$/i, "") || "Resume";

    const resume = await Resume.create({ userId, title });

    await Version.create({
      resumeId: resume._id,
      userId,
      number: 1,
      source: "upload",
      rawText: extracted.text,
      pages: extracted.pages
    });

    res.status(201).json({ id: resume.id, title, text: extracted.text });
  }
);

resumeRouter.get("/", async (_req, res) => {
  const resumes = await Resume.find({
    userId: res.locals.userId
  }).sort({ createdAt: -1 });

  res.json({
    resumes: resumes.map((r) => ({
      id: r.id,
      title: r.title,
      latestVersion: r.latestVersion
    }))
  });
});

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (_req, res) => String(res.locals.userId),
  message: { error: "AI limit reached. Try again in an hour." },
});

resumeRouter.post("/:id/parse", aiLimiter, async (req, res) => {
  const { id } = req.params;

  const version = isValidObjectId(id)
    ? await Version.findOne({
        resumeId: id,
        userId: res.locals.userId
      }).sort({ number: -1 })
    : null;

  if (!version) {
    res.status(404).json({ error: "Resume not found" });
    return;
  }

  if (version.parsed) {
    res.json({ parsed: version.parsed });
    return;
  }

  if (!process.env.GROQ_API_KEY) {
    res.status(503).json({
      error: "GROQ_API_KEY is missing from server/.env"
    });
    return;
  }

  try {
    version.parsed = await parseResume(version.rawText);
  } catch (err) {
    console.error(err);
    res.status(502).json({
      error: "AI parsing failed. Please try again."
    });
    return;
  }

  await version.save();
  res.json({ parsed: version.parsed });
});

const analyseBody = z.object({
  targetRole: z.string().trim().min(2).max(80),
  level: z.enum(["student", "experienced"]).default("student"),
});

resumeRouter.post(
  "/:id/analyse",
  aiLimiter,
  validateBody(analyseBody),
  async (req, res) => {
    const { id } = req.params;
    const userId = res.locals.userId;

    const version = isValidObjectId(id)
      ? await Version.findOne({ resumeId: id, userId }).sort({ number: -1 })
      : null;

    if (!version?.parsed) {
      res.status(404).json({ error: "Parsed resume not found" });
      return;
    }

    const { targetRole, level } = req.body;
    let result;

    try {
      result = await analyseResume(
        version.rawText,
        version.parsed,
        targetRole,
        level,
        version.pages ?? undefined
      );
    } catch (err) {
      console.error(err);
      res.status(502).json({
        error: "AI analysis failed. Please try again."
      });
      return;
    }

    const saved = await Analysis.create({
      userId,
      versionId: version._id,
      targetRole,
      level,
      score: result.score,
      result
    });

    res.status(201).json({
      analysis: { ...result, id: saved.id }
    });
  }
);

const applyBody = z.object({
  analysisId: z.string().regex(/^[a-f0-9]{24}$/),
  rewrites: z
    .array(
      z.object({
        ref: z.string().regex(/^(experience|projects)\.\d+\.\d+$/),
        text: z.string().trim().min(5).max(500)
      })
    )
    .min(1)
    .max(10),
});

resumeRouter.post("/:id/apply", validateBody(applyBody), async (req, res) => {
  const { id } = req.params;
  const userId = res.locals.userId;

  const resume = isValidObjectId(id)
    ? await Resume.findOne({ _id: id, userId })
    : null;

  const latest =
    resume &&
    (await Version.findOne({
      resumeId: resume._id,
      userId
    }).sort({ number: -1 }));

  if (!resume || !latest?.parsed) {
    res.status(404).json({ error: "Resume not found" });
    return;
  }

  const { analysisId, rewrites } = req.body;

  const analysis = await Analysis.findOne({
    _id: analysisId,
    userId,
    versionId: latest._id
  });

  if (!analysis) {
    res.status(409).json({
      error: "These suggestions are for an older version. Analyse the latest one first."
    });
    return;
  }

  const allowed = new Set(
    analysis.result.rewrites.map((r) => r.ref)
  );

  const parsed = structuredClone(latest.parsed);

  for (const { ref, text } of rewrites) {
    if (!allowed.has(ref)) {
      res.status(400).json({ error: "Unknown rewrite" });
      return;
    }

    const [section, i, j] = ref.split(".");
    parsed[section][Number(i)].bullets[Number(j)] = text;
  }

  const number = latest.number + 1;

  try {
    await Version.create({
      resumeId: resume._id,
      userId,
      number,
      source: "rewrite",
      parsed,
      rawText: renderResume(parsed)
    });
  } catch (err) {
    if (err?.code !== 11000) throw err;

    res.status(409).json({
      error: "That version was already created"
    });
    return;
  }

  resume.latestVersion = number;
  await resume.save();

  res.status(201).json({ number });
});

resumeRouter.get("/:id/versions", async (req, res) => {
  const { id } = req.params;

  const versions = isValidObjectId(id)
    ? await Version.find({
        resumeId: id,
        userId: res.locals.userId
      }).sort({ number: 1 })
    : [];

  res.json({
    versions: versions.map((v) => ({
      number: v.number,
      text: v.parsed ? renderResume(v.parsed) : v.rawText
    }))
  });
});

resumeRouter.get("/:id/latest", async (req, res) => {
  const { id } = req.params;
  const userId = res.locals.userId;

  const resume = isValidObjectId(id)
    ? await Resume.findOne({ _id: id, userId })
    : null;

  const versions = resume
    ? await Version.find({
        resumeId: resume._id,
        userId
      }).select("number").sort({ number: 1 })
    : [];

  const latest = versions.at(-1);

  if (!resume || !latest) {
    res.status(404).json({ error: "Resume not found" });
    return;
  }

  const analyses = await Analysis.find({
    userId,
    versionId: { $in: versions.map((v) => v._id) }
  }).sort({ createdAt: -1 });

  const current = analyses.find(
    (a) => String(a.versionId) === String(latest._id)
  );

  res.json({
    title: resume.title,
    version: latest.number,
    versions: versions.length,
    analysis: current ? { ...current.result, id: current.id } : null,
    last: analyses[0]
      ? {
          targetRole: analyses[0].targetRole,
          level: analyses[0].level
        }
      : null
  });
});
