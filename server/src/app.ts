import express, { type ErrorRequestHandler } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.js";
import { resumeRouter } from "./routes/resumes.js";
import { insightsRouter } from "./routes/insights.js";

export const app = express();

app.set("trust proxy", 1); // check this matches the number of proxies on your host
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// the proxy may cache responses it thinks are shareable: forbid that for API data
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});
app.use("/api/auth", authRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api", insightsRouter);

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? "Something went wrong" : "Bad request" });
};
app.use(onError);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});
