import mongoose from "mongoose";
import { VehicleModel, type VehicleDocument } from "../models/vehicle.model.ts";
import { HttpError } from "../types/http-error.ts";

type CreateVehicleInput = {
  make: string;
  model: string;
  year: number | null;
  user_id: string;
  auto_created?: boolean;
};

type UpdateVehicleInput = Partial<Omit<CreateVehicleInput, "auto_created">>;

const mapVehicle = (vehicle: VehicleDocument) => ({
  id: vehicle._id.toString(),
  make: vehicle.make,
  model: vehicle.model,
  year: vehicle.year,
  user_id: vehicle.user_id,
  auto_created: vehicle.auto_created,
  createdAt: vehicle.createdAt,
  updatedAt: vehicle.updatedAt,
});

const normalizeYear = (year?: number | null): number | null => {
  if (year === undefined || year === null) {
    return null;
  }
  const currentYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < 1886 || year > currentYear) {
    throw new HttpError(400, "Field 'year' must be between 1886 and next year");
  }
  return year;
};

export const createVehicle = async (input: CreateVehicleInput) => {
  const created = await VehicleModel.create({
    ...input,
    year: normalizeYear(input.year),
    auto_created: input.auto_created ?? false,
  });
  return mapVehicle(created as VehicleDocument);
};

export const createEmptyVehicleForUser = async (userId: string) => {
  const existing = await VehicleModel.findOne({ user_id: userId, auto_created: true });
  if (existing) {
    return mapVehicle(existing as VehicleDocument);
  }

  const created = await VehicleModel.create({
    make: "Unknown",
    model: "Unknown",
    year: null,
    user_id: userId,
    auto_created: true,
  });

  return mapVehicle(created as VehicleDocument);
};

export const getVehicles = async (userId?: string) => {
  const filter = userId ? { user_id: userId } : {};
  const vehicles = await VehicleModel.find(filter).sort({ createdAt: -1 });
  return vehicles.map((vehicle) => mapVehicle(vehicle as VehicleDocument));
};

export const getVehicleById = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid vehicle id");
  }

  const vehicle = await VehicleModel.findById(id);
  if (!vehicle) {
    throw new HttpError(404, "Vehicle not found");
  }
  return mapVehicle(vehicle as VehicleDocument);
};

export const updateVehicle = async (id: string, input: UpdateVehicleInput) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid vehicle id");
  }

  const payload = {
    ...input,
    year: normalizeYear(input.year),
  };

  const updated = await VehicleModel.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!updated) {
    throw new HttpError(404, "Vehicle not found");
  }
  return mapVehicle(updated as VehicleDocument);
};

export const deleteVehicle = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid vehicle id");
  }

  const deleted = await VehicleModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, "Vehicle not found");
  }
};
