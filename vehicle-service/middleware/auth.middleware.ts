import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../config/jwt.ts";
import { HttpError } from "../types/http-error.ts";

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new HttpError(401, "Unauthorized");
  }
  try {
    verifyToken(header.slice(7));
    next();
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
};
