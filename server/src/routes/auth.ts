import { Router } from "express";
import bcrypt from "bcrypt";
import { rateLimit } from "express-rate-limit";
import { User } from "../models/User.js";
import { validateBody } from "../middleware/validate.js";
import { COOKIE, cookieOptions, requireAuth, setAuthCookie } from "../middleware/auth.js";
import { loginSchema, registerSchema } from "../schemas/auth.js";

export const authRouter = Router();

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
// compared against when the email is unknown, so response time does not reveal accounts
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const publicUser = (u: { _id: unknown; name: string; email: string }) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
});

authRouter.post("/register", limiter, validateBody(registerSchema), async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
    setAuthCookie(res, user.id);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }
    throw err;
  }
});

authRouter.post("/login", limiter, validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  setAuthCookie(res, user.id);
  res.json({ user: publicUser(user) });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions).status(204).end();
});

authRouter.get("/me", requireAuth, async (_req, res) => {
  const user = await User.findById(res.locals.userId);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({ user: publicUser(user) });
});
