
import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email());

// bcrypt only reads the first 72 bytes of a password
const password = z
  .string()
  .min(8)
  .refine((p) => Buffer.byteLength(p) <= 72, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email,
  password,
});

export const loginSchema = z.object({ email, password });
