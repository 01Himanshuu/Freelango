/**
 * POST /api/upload
 * Accepts multipart/form-data with a "file" field.
 * Uploads to Cloudinary under the "freelango/avatars" folder.
 * Returns: { url, publicId }
 */
import { NextRequest, NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { getSessionFromCookie } from "@/lib/jwt";
import type { ApiResponse } from "@/types";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES  = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: NextRequest) {
  try {
    // 1. Auth required
    const session = await getSessionFromCookie();
    if (!session) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // 2. Parse multipart form
    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid form data" },
        { status: 400 }
      );
    }

    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "No file provided — field name must be 'file'" },
        { status: 400 }
      );
    }

    // 3. Validate type and size
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Only JPEG, PNG, and WebP images are allowed" },
        { status: 415 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "File size must be under 5 MB" },
        { status: 413 }
      );
    }

    // 4. Convert File → base64 data URI for Cloudinary SDK
    const arrayBuffer = await file.arrayBuffer();
    const base64      = Buffer.from(arrayBuffer).toString("base64");
    const dataUri     = `data:${file.type};base64,${base64}`;

    // 5. Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder:         "freelango/avatars",
      public_id:      `user_${session.userId}_${Date.now()}`,
      overwrite:      true,
      transformation: [
        { width: 400, height: 400, crop: "fill", gravity: "face" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          url:      result.secure_url,
          publicId: result.public_id,
          width:    result.width,
          height:   result.height,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[/api/upload]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Upload failed — check Cloudinary credentials" },
      { status: 500 }
    );
  }
}
