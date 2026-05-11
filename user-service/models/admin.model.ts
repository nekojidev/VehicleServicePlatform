import mongoose, { type InferSchemaType, type Model } from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

export type Admin = InferSchemaType<typeof adminSchema>;
export type AdminDocument = Admin & { _id: mongoose.Types.ObjectId };

export const AdminModel: Model<Admin> = mongoose.model<Admin>("Admin", adminSchema);
