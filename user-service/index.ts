import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.ts";
import { rabbitPublisher } from "./rabbit/publisher.ts";
import { authRouter } from "./routes/auth.routes.ts";
import { userRouter } from "./routes/user.routes.ts";
import { requireAuth } from "./middleware/auth.middleware.ts";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "user-service" });
});

app.use(authRouter);
app.use(requireAuth);
app.use(userRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDb();
    await rabbitPublisher.connect();

    app.listen(env.port, () => {
      console.log(`User Service listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

start();
