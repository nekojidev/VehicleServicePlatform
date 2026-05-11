import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { AdminModel } from "../models/admin.model.ts";
import { signToken } from "../config/jwt.ts";
import { HttpError } from "../types/http-error.ts";

export const authRouter = Router();

authRouter.post("/auth/register", async (req: Request, res: Response) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) throw new HttpError(400, "username and password are required");
  if (password.length < 6) throw new HttpError(400, "Password must be at least 6 characters");

  const exists = await AdminModel.findOne({ username });
  if (exists) throw new HttpError(409, "Username already taken");

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await AdminModel.create({ username, passwordHash });
  const token = signToken({ sub: admin._id.toString(), username });
  res.status(201).json({ token, username });
});

authRouter.post("/auth/login", async (req: Request, res: Response) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) throw new HttpError(400, "username and password are required");

  const admin = await AdminModel.findOne({ username });
  if (!admin) throw new HttpError(401, "Invalid credentials");

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) throw new HttpError(401, "Invalid credentials");

  const token = signToken({ sub: admin._id.toString(), username });
  res.json({ token, username });
});
