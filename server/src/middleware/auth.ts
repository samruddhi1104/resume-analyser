import type { RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const COOKIE = "token";
const WEEK = 7 * 24 * 60 * 60 * 1000;

export const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function setAuthCookie(res: Response, userId: string) {
  const token = jwt.sign({ sub: userId }, env.JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK });
}

export const requireAuth: RequestHandler = (req, res, next) => {
  try {
    const payload = jwt.verify(req.cookies[COOKIE], env.JWT_SECRET, { algorithms: ["HS256"] });
    res.locals.userId = (payload as jwt.JwtPayload).sub;
    next();
  } catch {
    res.status(401).json({ error: "Not authenticated" });
  }
};
