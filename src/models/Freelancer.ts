/**
 * Freelancer profile model.
 * Separate from User (auth) — stores all discovery/marketplace data.
 * The embedding field is used for Atlas Vector Search (cosine similarity).
 */
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IFreelancerDocument extends Document {
  userId: Types.ObjectId;       // ref → User
  title: string;                // e.g. "Full-Stack React Developer"
  bio: string;
  skills: string[];
  hourlyRate: number;           // INR per hour
  location: string;             // e.g. "Bangalore, India"
  experience: number;           // years
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
  isAvailable: boolean;
  totalReviews: number;
  averageRating: number;
  embedding?: number[];         // 384-dim vector — select: false
  createdAt: Date;
  updatedAt: Date;
}

const FreelancerSchema = new Schema<IFreelancerDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      unique: true,             // one profile per user
    },
    title: {
      type: String,
      required: [true, "Professional title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    bio: {
      type: String,
      required: [true, "Bio is required"],
      trim: true,
      minlength: [50, "Bio must be at least 50 characters"],
      maxlength: [2000, "Bio cannot exceed 2000 characters"],
    },
    skills: {
      type: [String],
      required: [true, "At least one skill is required"],
      validate: {
        validator: (v: string[]) => v.length >= 1 && v.length <= 20,
        message: "Provide between 1 and 20 skills",
      },
    },
    hourlyRate: {
      type: Number,
      required: [true, "Hourly rate is required"],
      min: [50, "Minimum hourly rate is ₹50"],
      max: [100000, "Maximum hourly rate is ₹1,00,000"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    experience: {
      type: Number,
      required: [true, "Years of experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [50, "Experience cannot exceed 50 years"],
    },
    portfolioUrl: { type: String, trim: true },
    githubUrl:    { type: String, trim: true },
    linkedinUrl:  { type: String, trim: true },
    avatarUrl:    { type: String, default: null },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    embedding: {
      type: [Number],
      default: undefined,
      select: false,            // never returned in queries (large field)
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes for common queries
FreelancerSchema.index({ skills: 1 });
FreelancerSchema.index({ isAvailable: 1 });
FreelancerSchema.index({ hourlyRate: 1 });
FreelancerSchema.index({ averageRating: -1 });
FreelancerSchema.index({ location: "text", title: "text", bio: "text" }); // text search fallback

const Freelancer: Model<IFreelancerDocument> =
  mongoose.models.Freelancer ??
  mongoose.model<IFreelancerDocument>("Freelancer", FreelancerSchema);

export default Freelancer;
