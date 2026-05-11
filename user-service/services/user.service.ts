import mongoose from "mongoose";
import { UserModel, type UserDocument } from "../models/user.model.ts";
import { rabbitPublisher } from "../rabbit/publisher.ts";
import { HttpError } from "../types/http-error.ts";

type CreateUserInput = {
  name: string;
  email: string;
};

type UpdateUserInput = Partial<CreateUserInput>;

const mapUser = (user: UserDocument) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const handleMongoError = (error: unknown): never => {
  if (error instanceof mongoose.Error.ValidationError) {
    throw new HttpError(400, "Validation failed", error.errors);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    throw new HttpError(409, "Email already exists");
  }

  throw error;
};

export const createUser = async (input: CreateUserInput) => {
  try {
    const created = await UserModel.create(input);
    await rabbitPublisher.publishUserCreated({
      type: "USER_CREATED",
      eventVersion: 1,
      data: {
        id: created._id.toString(),
        email: created.email,
      },
      meta: {
        occurredAt: new Date().toISOString(),
      },
    });
    return mapUser(created as UserDocument);
  } catch (error) {
    handleMongoError(error);
  }
};

export const getUsers = async () => {
  const users = await UserModel.find().sort({ createdAt: -1 });
  return users.map((user) => mapUser(user as UserDocument));
};

export const getUserById = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid user id");
  }

  const user = await UserModel.findById(id);
  if (!user) {
    throw new HttpError(404, "User not found");
  }

  return mapUser(user as UserDocument);
};

export const updateUser = async (id: string, input: UpdateUserInput) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid user id");
  }

  try {
    const updated = await UserModel.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      throw new HttpError(404, "User not found");
    }
    return mapUser(updated as UserDocument);
  } catch (error) {
    handleMongoError(error);
  }
};

export const deleteUser = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "Invalid user id");
  }

  const deleted = await UserModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, "User not found");
  }
};
