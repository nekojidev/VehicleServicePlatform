import { Router } from "express";
import {
  createVehicleHandler,
  deleteVehicleHandler,
  getVehicleByIdHandler,
  getVehiclesHandler,
  updateVehicleHandler,
} from "../controllers/vehicle.controller.ts";

export const vehicleRouter = Router();

vehicleRouter.post("/vehicles", createVehicleHandler);
vehicleRouter.get("/vehicles", getVehiclesHandler);
vehicleRouter.get("/vehicles/:id", getVehicleByIdHandler);
vehicleRouter.put("/vehicles/:id", updateVehicleHandler);
vehicleRouter.delete("/vehicles/:id", deleteVehicleHandler);
