
import { z } from "zod";

export const env = z
  .object({
    PORT: z.coerce.number().default(5000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(32),
    CLIENT_URL: z.url(),
  })
  .parse(process.env);
