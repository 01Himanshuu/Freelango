/**
 * POST /api/freelancers  — Create a freelancer profile (auth required, role=freelancer)
 * GET  /api/freelancers  — List freelancer profiles (public, with filters)
 */
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import Freelancer from "@/models/Freelancer";
import { getSessionFromCookie } from "@/lib/jwt";
import { createFreelancerSchema } from "@/lib/validations/freelancer";
import {
  generateEmbedding,
  buildFreelancerText,
} from "@/lib/embeddings";
import type { ApiResponse } from "@/types";

// ─── POST /api/freelancers ────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    // 1. Auth check — must be logged in
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // 2. Role check — only freelancers can create profiles
    if (session.role !== "freelancer") {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Only freelancers can create a profile" },
        { status: 403 }
      );
    }

    // 3. Parse & validate body
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const parsed = createFreelancerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Validation failed",
        },
        { status: 422 }
      );
    }

    const data = parsed.data;

    // 4. Connect to DB
    await connectDB();

    // 5. Check if profile already exists for this user
    const existing = await Freelancer.findOne({ userId: session.userId });
    if (existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Freelancer profile already exists. Use PUT to update." },
        { status: 409 }
      );
    }

    // 6. Generate embedding from bio + skills + title + location
    let embedding: number[] | undefined;
    try {
      const embeddingText = buildFreelancerText({
        title: data.title,
        bio: data.bio,
        skills: data.skills,
        location: data.location,
      });
      embedding = await generateEmbedding(embeddingText);
    } catch (embErr) {
      // Non-fatal: log and continue without embedding
      console.warn("[/api/freelancers POST] Embedding generation failed:", embErr);
    }

    // 7. Create freelancer profile
    const freelancer = await Freelancer.create({
      userId: session.userId,
      ...data,
      embedding,
    });

    // 8. Return created profile (without embedding)
    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          id: freelancer._id.toString(),
          userId: freelancer.userId.toString(),
          title: freelancer.title,
          bio: freelancer.bio,
          skills: freelancer.skills,
          hourlyRate: freelancer.hourlyRate,
          location: freelancer.location,
          experience: freelancer.experience,
          portfolioUrl: freelancer.portfolioUrl,
          githubUrl: freelancer.githubUrl,
          linkedinUrl: freelancer.linkedinUrl,
          avatarUrl: freelancer.avatarUrl,
          isAvailable: freelancer.isAvailable,
          averageRating: freelancer.averageRating,
          totalReviews: freelancer.totalReviews,
          embeddingStored: !!embedding,
          createdAt: freelancer.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[/api/freelancers POST]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ─── GET /api/freelancers ─────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // Query params for filtering
    const skill       = searchParams.get("skill");        // filter by skill
    const minRate     = searchParams.get("minRate");      // min hourly rate (INR)
    const maxRate     = searchParams.get("maxRate");      // max hourly rate (INR)
    const location    = searchParams.get("location");     // filter by location
    const available   = searchParams.get("available");    // "true" | "false"
    const page        = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit       = Math.min(20, parseInt(searchParams.get("limit") ?? "10"));
    const skip        = (page - 1) * limit;

    // Build filter object
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    if (skill)     filter.skills    = { $in: [skill] };
    if (location)  filter.location  = { $regex: location, $options: "i" };
    if (available) filter.isAvailable = available === "true";
    if (minRate || maxRate) {
      filter.hourlyRate = {};
      if (minRate) filter.hourlyRate.$gte = parseInt(minRate);
      if (maxRate) filter.hourlyRate.$lte = parseInt(maxRate);
    }

    await connectDB();

    const [freelancers, total] = await Promise.all([
      Freelancer.find(filter)
        .sort({ averageRating: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Freelancer.countDocuments(filter),
    ]);

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          freelancers: freelancers.map((f) => ({
            id: f._id.toString(),
            userId: f.userId.toString(),
            title: f.title,
            bio: f.bio,
            skills: f.skills,
            hourlyRate: f.hourlyRate,
            location: f.location,
            experience: f.experience,
            avatarUrl: f.avatarUrl,
            isAvailable: f.isAvailable,
            averageRating: f.averageRating,
            totalReviews: f.totalReviews,
            portfolioUrl: f.portfolioUrl,
          })),
          pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
          },
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[/api/freelancers GET]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
