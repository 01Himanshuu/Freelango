import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { IGigBase, GigStatus } from "@/types";

export interface IGigDocument extends Omit<IGigBase, "clientId">, Document {
  clientId: Types.ObjectId;
}

const GigSchema = new Schema<IGigDocument>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    budget: {
      type: Number,
      required: [true, "Budget is required"],
      min: [0, "Budget cannot be negative"],
    },
    budgetType: {
      type: String,
      enum: ["fixed", "hourly"],
      required: [true, "Budget type is required"],
    },
    skills: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["open", "closed", "in_progress", "completed"] as GigStatus[],
      default: "open",
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Client ID is required"],
    },
    embedding: {
      type: [Number],
      default: undefined,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound index for common list queries
GigSchema.index({ status: 1, createdAt: -1 });
GigSchema.index({ clientId: 1 });
GigSchema.index({ skills: 1 });

const Gig: Model<IGigDocument> =
  mongoose.models.Gig ?? mongoose.model<IGigDocument>("Gig", GigSchema);

export default Gig;
