/**
 * GET /api/health
 * Checks MongoDB connectivity. Safe to call from browser or Postman.
 * Remove or restrict this route before deploying to production.
 */
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import mongoose from "mongoose";

export async function GET() {
  try {
    await connectDB();

    const state = mongoose.connection.readyState;
    // 0 = disconnected | 1 = connected | 2 = connecting | 3 = disconnecting
    const stateMap: Record<number, string> = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    return NextResponse.json({
      success: true,
      database: {
        status: stateMap[state] ?? "unknown",
        name: mongoose.connection.name,
        host: mongoose.connection.host,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
