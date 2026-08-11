import { z } from "zod";

export const createFreelancerSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(120, "Title cannot exceed 120 characters")
    .trim(),

  bio: z
    .string()
    .min(50, "Bio must be at least 50 characters")
    .max(2000, "Bio cannot exceed 2000 characters")
    .trim(),

  skills: z
    .array(z.string().trim().min(1))
    .min(1, "At least one skill is required")
    .max(20, "Maximum 20 skills allowed"),

  hourlyRate: z
    .number({ error: "Hourly rate must be a number" })
    .min(50, "Minimum hourly rate is ₹50")
    .max(100000, "Maximum hourly rate is ₹1,00,000"),

  location: z
    .string()
    .min(2, "Location is required")
    .max(100)
    .trim(),

  experience: z
    .number({ error: "Experience must be a number" })
    .min(0, "Experience cannot be negative")
    .max(50, "Experience cannot exceed 50 years"),

  portfolioUrl: z.string().url("Invalid portfolio URL").optional().or(z.literal("")),
  githubUrl:    z.string().url("Invalid GitHub URL").optional().or(z.literal("")),
  linkedinUrl:  z.string().url("Invalid LinkedIn URL").optional().or(z.literal("")),
  avatarUrl:    z.string().optional(),
});

export type CreateFreelancerInput = z.infer<typeof createFreelancerSchema>;
