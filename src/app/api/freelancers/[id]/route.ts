/**
 * GET /api/freelancers/[id] — Get a single freelancer profile by ID
 */
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongoose";
import Freelancer from "@/models/Freelancer";
import type { ApiResponse } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Validate ObjectId format
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid freelancer ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const freelancer = await Freelancer.findById(id)
      .populate("userId", "name email avatarUrl") // join basic user info
      .lean();

    if (!freelancer) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Freelancer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          id: freelancer._id.toString(),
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
          user: freelancer.userId, // populated name/email
          createdAt: freelancer.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[/api/freelancers/[id] GET]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
