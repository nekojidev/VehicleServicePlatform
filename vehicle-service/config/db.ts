import mongoose from "mongoose";
import { env } from "./env.ts";

export const connectDb = async (): Promise<void> => {
  await mongoose.connect(env.mongoUri);
  console.log("Vehicle Service connected to MongoDB");
};
