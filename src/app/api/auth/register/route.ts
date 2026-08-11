/**
 * POST /api/auth/register
 * Creates a new user account and returns a signed JWT in an HTTP-only cookie.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import { signToken, buildAuthCookieHeader } from "@/lib/jwt";
import { registerSchema } from "@/lib/validations/auth";
import type { ApiResponse } from "@/types";

const SALT_ROUNDS = 12;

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

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Validation failed",
        },
        { status: 422 }
      );
    }

    const { name, email, password, role } = parsed.data;

    // 2. Connect to DB
    await connectDB();

    // 3. Check for duplicate email
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // 4. Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 5. Create user
    const user = await User.create({ name, email, passwordHash, role });

    // 6. Sign JWT
    const token = await signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    // 7. Return user (no hash) + set cookie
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
      { status: 201 }
    );

    response.headers.set("Set-Cookie", buildAuthCookieHeader(token));
    return response;
  } catch (err) {
    console.error("[/api/auth/register]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
