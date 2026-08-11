import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import clientPromise from "@/lib/mongodb";
import { connectDB } from "@/lib/mongoose";
import Freelancer from "@/models/Freelancer";
import type { ApiResponse } from "@/types";

const DB_NAME    = "freelango";
const COLLECTION = "freelancers";
const VECTOR_INDEX = "freelancer_vector_index";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid freelancer ID" },
        { status: 400 }
      );
    }

    // 1. Fetch the source freelancer's embedding using native driver
    const client     = await clientPromise;
    const collection = client.db(DB_NAME).collection(COLLECTION);

    const source = await collection.findOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { projection: { embedding: 1 } }
    );

    if (!source?.embedding?.length) {
      // No embedding — fall back to skill-based similarity
      await connectDB();
      const fallbackSource = await Freelancer.findById(id).lean();
      if (!fallbackSource) {
        return NextResponse.json<ApiResponse>(
          { success: false, error: "Freelancer not found" },
          { status: 404 }
        );
      }

      const similar = await Freelancer.find({
        _id: { $ne: fallbackSource._id },
        skills: { $in: fallbackSource.skills },
        isAvailable: true,
      })
        .sort({ averageRating: -1 })
        .limit(4)
        .lean();

      return NextResponse.json<ApiResponse>({
        success: true,
        data: { similar: similar.map(formatDoc), aiPowered: false },
      });
    }

    // 2. Vector search using source embedding
    const pipeline = [
      {
        $vectorSearch: {
          index:         VECTOR_INDEX,
          path:          "embedding",
          queryVector:   source.embedding,
          numCandidates: 50,
          limit:         5,
        },
      },
      { $addFields: { score: { $meta: "vectorSearchScore" } } },
      // Exclude the source freelancer itself
      { $match: { _id: { $ne: new mongoose.Types.ObjectId(id) }, isAvailable: true } },
      { $limit: 4 },
      { $project: { embedding: 0 } },
    ];

    const docs = await collection.aggregate(pipeline).toArray();

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        similar: docs.map((d) => ({
          id:            d._id.toString(),
          title:         d.title,
          bio:           d.bio,
          skills:        d.skills,
          hourlyRate:    d.hourlyRate,
          location:      d.location,
          avatarUrl:     d.avatarUrl ?? null,
          averageRating: d.averageRating,
          totalReviews:  d.totalReviews,
          score:         Number((d.score as number).toFixed(4)),
        })),
        aiPowered: true,
      },
    });
  } catch (err) {
    console.error("[/api/freelancers/similar/[id]]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatDoc(f: any) {
  return {
    id:            f._id.toString(),
    title:         f.title,
    bio:           f.bio,
    skills:        f.skills,
    hourlyRate:    f.hourlyRate,
    location:      f.location,
    avatarUrl:     f.avatarUrl ?? null,
    averageRating: f.averageRating,
    totalReviews:  f.totalReviews,
    score:         null,
  };
}
