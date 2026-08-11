/**
 * GET /api/auth/me
 * Returns the current authenticated user from the JWT cookie.
 * Used by client components to hydrate auth state.
 */
import { NextResponse } from "next/server";
import { getSessionFromCookie } from "@/lib/jwt";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import type { ApiResponse } from "@/types";

export async function GET() {
  try {
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    await connectDB();
    const user = await User.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<{
      id: string;
      name: string;
      email: string;
      role: string;
      avatarUrl: string | null;
      bio: string | undefined;
      skills: string[] | undefined;
      location: string | undefined;
      hourlyRate: number | undefined;
    }>>(
      {
        success: true,
        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl ?? null,
          bio: user.bio,
          skills: user.skills,
          location: user.location,
          hourlyRate: user.hourlyRate,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[/api/auth/me]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
