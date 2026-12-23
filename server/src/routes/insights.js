
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { dashboard, history, insights, loadData, versionList } from "../services/stats.js";

export const insightsRouter = Router();

insightsRouter.use(requireAuth);

insightsRouter.get("/dashboard", async (_req, res) => {
  res.json(dashboard(await loadData(res.locals.userId)));
});

insightsRouter.get("/insights", async (_req, res) => {
  res.json(insights(await loadData(res.locals.userId)));
});

insightsRouter.get("/history", async (_req, res) => {
  res.json({ events: history(await loadData(res.locals.userId)) });
});

const filters = z.object({
  resumeId: z.string().regex(/^[a-f0-9]{24}$/).optional(),
  source: z.enum(["upload", "rewrite"]).optional(),
});

insightsRouter.get("/versions", async (req, res) => {
  const parsed = filters.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid filter" });
    return;
  }

  const data = await loadData(res.locals.userId);

  res.json({
    versions: versionList(data, parsed.data),
    resumes: data.resumes.map((r) => ({
      id: r.id,
      title: r.title
    })),
  });
});
