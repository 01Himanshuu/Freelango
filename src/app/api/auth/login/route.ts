/**
 * POST /api/auth/login
 * Validates credentials and returns a signed JWT in an HTTP-only cookie.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import { signToken, buildAuthCookieHeader } from "@/lib/jwt";
import { loginSchema } from "@/lib/validations/auth";
import type { ApiResponse } from "@/types";

export async function POST(req: NextRequest) {
  try {
    // 1. Parse & validate body
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Validation failed",
        },
        { status: 422 }
      );
    }

    const { email, password } = parsed.data;

    // 2. Connect to DB
    await connectDB();

    // 3. Find user — explicitly select passwordHash (hidden by default)
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      // Uniform message prevents user enumeration
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // 4. Verify password
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // 5. Sign JWT
    const token = await signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // 6. Return user + set cookie
    const response = NextResponse.json<ApiResponse<{
      id: string;
      name: string;
      email: string;
      role: string;
    }>>(
      {
        success: true,
        data: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );

    response.headers.set("Set-Cookie", buildAuthCookieHeader(token));
    return response;
  } catch (err) {
    console.error("[/api/auth/login]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
