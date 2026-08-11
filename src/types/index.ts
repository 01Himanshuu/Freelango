/**
 * Shared TypeScript interfaces for Freelango.
 * Keep domain types here; Mongoose document types live in /models.
 */

// ─── User ─────────────────────────────────────────────────────────────────────

export type UserRole = "freelancer" | "client";

export interface IUserBase {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  bio?: string;
  skills?: string[];          // for freelancers
  location?: string;          // e.g. "Mumbai, India"
  hourlyRate?: number;        // INR per hour
  embedding?: number[];       // 384-dim vector
  createdAt: Date;
  updatedAt: Date;
}

// ─── Gig ──────────────────────────────────────────────────────────────────────

export type GigStatus = "open" | "closed" | "in_progress" | "completed";

export interface IGigBase {
  title: string;
  description: string;
  budget: number;             // INR
  budgetType: "fixed" | "hourly";
  skills: string[];
  status: GigStatus;
  clientId: string;           // ObjectId ref → User
  embedding?: number[];       // 384-dim vector
  createdAt: Date;
  updatedAt: Date;
}

// ─── Proposal ─────────────────────────────────────────────────────────────────

export type ProposalStatus = "pending" | "accepted" | "rejected";

export interface IProposalBase {
  gigId: string;              // ObjectId ref → Gig
  freelancerId: string;       // ObjectId ref → User
  coverLetter: string;
  bidAmount: number;          // INR
  status: ProposalStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;
