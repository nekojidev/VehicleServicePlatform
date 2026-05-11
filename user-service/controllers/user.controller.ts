import type { Request, Response } from "express";
import {
  createUser,
  deleteUser,
  getUserById,
  getUsers,
  updateUser,
} from "../services/user.service.ts";
import { HttpError } from "../types/http-error.ts";

const getRouteParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${name}`);
  }
  return value;
};

const validateCreatePayload = (body: unknown): { name: string; email: string } => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be an object");
  }

  const { name, email } = body as { name?: string; email?: string };
  if (!name || typeof name !== "string") {
    throw new HttpError(400, "Field 'name' is required");
  }
  if (!email || typeof email !== "string") {
    throw new HttpError(400, "Field 'email' is required");
  }
  return { name, email };
};

const validateUpdatePayload = (
  body: unknown,
): { name?: string; email?: string } => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be an object");
  }

  const payload: { name?: string; email?: string } = {};
  const { name, email } = body as { name?: unknown; email?: unknown };

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new HttpError(400, "Field 'name' must be a non-empty string");
    }
    payload.name = name;
  }

  if (email !== undefined) {
    if (typeof email !== "string" || email.trim().length === 0) {
      throw new HttpError(400, "Field 'email' must be a non-empty string");
    }
    payload.email = email;
  }

  if (!payload.name && !payload.email) {
    throw new HttpError(400, "At least one field is required for update");
  }

  return payload;
};

export const createUserHandler = async (req: Request, res: Response) => {
  const payload = validateCreatePayload(req.body);
  const user = await createUser(payload);
  res.status(201).json(user);
};

export const getUsersHandler = async (_req: Request, res: Response) => {
  const users = await getUsers();
  res.status(200).json(users);
};

export const getUserByIdHandler = async (req: Request, res: Response) => {
  const user = await getUserById(getRouteParam(req.params.id, "user id"));
  res.status(200).json(user);
};

export const updateUserHandler = async (req: Request, res: Response) => {
  const payload = validateUpdatePayload(req.body);
  const user = await updateUser(getRouteParam(req.params.id, "user id"), payload);
  res.status(200).json(user);
};

export const deleteUserHandler = async (req: Request, res: Response) => {
  await deleteUser(getRouteParam(req.params.id, "user id"));
  res.status(204).send();
};
