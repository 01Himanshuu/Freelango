import mongoose, { Schema, Document, Model } from "mongoose";
import type { IUserBase, UserRole } from "@/types";

export interface IUserDocument extends IUserBase, Document {}

const UserSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ["freelancer", "client"] as UserRole[],
      required: [true, "Role is required"],
    },
    avatarUrl: { type: String, default: null },
    bio: { type: String, maxlength: [1000, "Bio cannot exceed 1000 characters"] },
    skills: [{ type: String, trim: true }],
    location: { type: String, trim: true },
    hourlyRate: { type: Number, min: 0 },
    embedding: {
      type: [Number],
      default: undefined,
      select: false, // exclude by default (large field)
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent model re-compilation during Next.js hot-reload
const User: Model<IUserDocument> =
  mongoose.models.User ??
  mongoose.model<IUserDocument>("User", UserSchema);

export default User;
