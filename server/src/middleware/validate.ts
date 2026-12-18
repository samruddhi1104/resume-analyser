import type { RequestHandler } from "express";
import { z } from "zod";

export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Invalid input", fields: z.flattenError(result.error).fieldErrors });
      return;
    }
    req.body = result.data;
    next();
  };
