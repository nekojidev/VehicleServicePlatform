import type { Request, Response } from "express";
import {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicles,
  updateVehicle,
} from "../services/vehicle.service.ts";
import { HttpError } from "../types/http-error.ts";

const getRouteParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== "string") {
    throw new HttpError(400, `Invalid ${name}`);
  }
  return value;
};

const validateCreatePayload = (
  body: unknown,
): { make: string; model: string; year: number | null; user_id: string } => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be an object");
  }

  const { make, model, year, user_id } = body as {
    make?: unknown;
    model?: unknown;
    year?: unknown;
    user_id?: unknown;
  };

  if (!make || typeof make !== "string") {
    throw new HttpError(400, "Field 'make' is required");
  }
  if (!model || typeof model !== "string") {
    throw new HttpError(400, "Field 'model' is required");
  }
  if (!user_id || typeof user_id !== "string") {
    throw new HttpError(400, "Field 'user_id' is required");
  }
  if (year !== undefined && year !== null && typeof year !== "number") {
    throw new HttpError(400, "Field 'year' must be number or null");
  }

  return { make, model, year: (year as number | null | undefined) ?? null, user_id };
};

const validateUpdatePayload = (
  body: unknown,
): { make?: string; model?: string; year?: number | null; user_id?: string } => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Request body must be an object");
  }

  const payload: { make?: string; model?: string; year?: number | null; user_id?: string } = {};
  const { make, model, year, user_id } = body as {
    make?: unknown;
    model?: unknown;
    year?: unknown;
    user_id?: unknown;
  };

  if (make !== undefined) {
    if (typeof make !== "string" || make.trim().length === 0) {
      throw new HttpError(400, "Field 'make' must be a non-empty string");
    }
    payload.make = make;
  }

  if (model !== undefined) {
    if (typeof model !== "string" || model.trim().length === 0) {
      throw new HttpError(400, "Field 'model' must be a non-empty string");
    }
    payload.model = model;
  }

  if (year !== undefined) {
    if (year !== null && typeof year !== "number") {
      throw new HttpError(400, "Field 'year' must be number or null");
    }
    payload.year = year as number | null;
  }

  if (user_id !== undefined) {
    if (typeof user_id !== "string" || user_id.trim().length === 0) {
      throw new HttpError(400, "Field 'user_id' must be a non-empty string");
    }
    payload.user_id = user_id;
  }

  if (Object.keys(payload).length === 0) {
    throw new HttpError(400, "At least one field is required for update");
  }

  return payload;
};

export const createVehicleHandler = async (req: Request, res: Response) => {
  const payload = validateCreatePayload(req.body);
  const vehicle = await createVehicle(payload);
  res.status(201).json(vehicle);
};

export const getVehiclesHandler = async (req: Request, res: Response) => {
  const userId =
    typeof req.query.user_id === "string" ? req.query.user_id : undefined;
  const vehicles = await getVehicles(userId);
  res.status(200).json(vehicles);
};

export const getVehicleByIdHandler = async (req: Request, res: Response) => {
  const vehicle = await getVehicleById(getRouteParam(req.params.id, "vehicle id"));
  res.status(200).json(vehicle);
};

export const updateVehicleHandler = async (req: Request, res: Response) => {
  const payload = validateUpdatePayload(req.body);
  const vehicle = await updateVehicle(getRouteParam(req.params.id, "vehicle id"), payload);
  res.status(200).json(vehicle);
};

export const deleteVehicleHandler = async (req: Request, res: Response) => {
  await deleteVehicle(getRouteParam(req.params.id, "vehicle id"));
  res.status(204).send();
};
