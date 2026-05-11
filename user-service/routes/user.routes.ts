import { Router } from "express";
import {
  createUserHandler,
  deleteUserHandler,
  getUserByIdHandler,
  getUsersHandler,
  updateUserHandler,
} from "../controllers/user.controller.ts";

export const userRouter = Router();

userRouter.post("/users", createUserHandler);
userRouter.get("/users", getUsersHandler);
userRouter.get("/users/:id", getUserByIdHandler);
userRouter.put("/users/:id", updateUserHandler);
userRouter.delete("/users/:id", deleteUserHandler);
