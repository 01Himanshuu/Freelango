import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import Freelancer from "@/models/Freelancer";
import type { ApiResponse } from "@/types";

export async function GET() {
  try {
    await connectDB();

    const freelancers = await Freelancer.find({ isAvailable: true })
      .sort({ averageRating: -1, totalReviews: -1 })
      .limit(6)
      .lean();

    return NextResponse.json<ApiResponse>({
      success: true,
      data: freelancers.map((f) => ({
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
        portfolioUrl: f.portfolioUrl ?? null,
      })),
    });
  } catch (err) {
    console.error("[/api/freelancers/featured]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
