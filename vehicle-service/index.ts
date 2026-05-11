import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.ts";
import { rabbitConsumer } from "./rabbit/consumer.ts";
import { vehicleRouter } from "./routes/vehicle.routes.ts";
import { requireAuth } from "./middleware/auth.middleware.ts";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "vehicle-service" });
});

app.use(requireAuth);
app.use(vehicleRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDb();
    await rabbitConsumer.connectAndConsume();

    app.listen(env.port, () => {
      console.log(`Vehicle Service listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

start();
