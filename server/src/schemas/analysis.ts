import { z } from "zod";

const score = z.number().int().min(0).max(25);
const text = z.string();

export const analysisSchema = z.object({
  breakdown: z.object({ keywords: score, clarity: score }),
  issues: z
    .array(z.object({ severity: z.enum(["high", "medium", "low"]), title: text, fix: text, kind: z.enum(["present", "missing"]), quote: text }))
    .min(1),
  strengths: z.array(z.object({ title: text, quote: text })).min(1),
  rewrites: z.array(z.object({ ref: text, improved: text, rationale: text })),
  keywords: z.object({ present: z.array(text), missing: z.array(text) }),
});
