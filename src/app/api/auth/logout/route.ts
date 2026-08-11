/**
 * POST /api/auth/logout
 * Clears the auth cookie.
 */
import { NextResponse } from "next/server";
import { buildClearCookieHeader } from "@/lib/jwt";
import type { ApiResponse } from "@/types";

export async function POST() {
  const response = NextResponse.json<ApiResponse>(
    { success: true, data: { message: "Logged out successfully" } },
    { status: 200 }
  );
  response.headers.set("Set-Cookie", buildClearCookieHeader());
  return response;
}
