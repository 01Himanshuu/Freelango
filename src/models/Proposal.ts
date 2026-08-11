import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { IProposalBase, ProposalStatus } from "@/types";

export interface IProposalDocument
  extends Omit<IProposalBase, "gigId" | "freelancerId">,
    Document {
  gigId: Types.ObjectId;
  freelancerId: Types.ObjectId;
}

const ProposalSchema = new Schema<IProposalDocument>(
  {
    gigId: {
      type: Schema.Types.ObjectId,
      ref: "Gig",
      required: [true, "Gig ID is required"],
    },
    freelancerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Freelancer ID is required"],
    },
    coverLetter: {
      type: String,
      required: [true, "Cover letter is required"],
      trim: true,
      maxlength: [3000, "Cover letter cannot exceed 3000 characters"],
    },
    bidAmount: {
      type: Number,
      required: [true, "Bid amount is required"],
      min: [0, "Bid amount cannot be negative"],
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"] as ProposalStatus[],
      default: "pending",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// One proposal per freelancer per gig
ProposalSchema.index({ gigId: 1, freelancerId: 1 }, { unique: true });
ProposalSchema.index({ freelancerId: 1 });
ProposalSchema.index({ gigId: 1, status: 1 });

const Proposal: Model<IProposalDocument> =
  mongoose.models.Proposal ??
  mongoose.model<IProposalDocument>("Proposal", ProposalSchema);

export default Proposal;
