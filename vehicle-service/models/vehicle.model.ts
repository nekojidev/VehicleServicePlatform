import mongoose, { type InferSchemaType, type Model } from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, default: null },
    user_id: { type: String, required: true, index: true },
    auto_created: { type: Boolean, default: false },
  },
  { timestamps: true },
);

vehicleSchema.index({ user_id: 1, auto_created: 1 }, { unique: false });

export type Vehicle = InferSchemaType<typeof vehicleSchema>;
export type VehicleDocument = Vehicle & { _id: mongoose.Types.ObjectId };

export const VehicleModel: Model<Vehicle> = mongoose.model<Vehicle>("Vehicle", vehicleSchema);
