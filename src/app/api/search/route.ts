import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import Freelancer from "@/models/Freelancer";
import mongoose from "mongoose";
import type { ApiResponse } from "@/types";

export const dynamic = "force-dynamic";

// Common words to ignore
const STOP_WORDS = new Set([
  "near", "in", "at", "for", "the", "a", "an", "and", "or",
  "with", "from", "to", "of", "is", "are", "i", "me", "my",
]);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const q        = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const city     = searchParams.get("city")?.trim() || "";
    const maxPrice = parseInt(searchParams.get("maxPrice") || "999999");
    const sort     = searchParams.get("sort") || "relevance";
    const page     = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit    = Math.min(20, parseInt(searchParams.get("limit") || "12"));
    const skip     = (page - 1) * limit;

    await connectDB();

    // ── Parse query words ─────────────────────────────────────────────────────
    const words = q
      .toLowerCase()
      .split(/[\s,]+/)
      .map(w => w.replace(/[^a-z0-9.#+]/gi, ""))
      .filter(w => w.length >= 2 && !STOP_WORDS.has(w));

    // ── Shared extra filters (category / city / price) ────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const extraFilters: Record<string, any>[] = [{ isAvailable: true }];

    if (category) {
      extraFilters.push({
        $or: [
          { skills: { $elemMatch: { $regex: category, $options: "i" } } },
          { title:  { $regex: category, $options: "i" } },
        ],
      });
    }
    if (city && city !== "All Cities") {
      extraFilters.push({ location: { $regex: city, $options: "i" } });
    }
    if (maxPrice < 999999) {
      extraFilters.push({ hourlyRate: { $lte: maxPrice } });
    }

    // ── Sort ──────────────────────────────────────────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sortMap: Record<string, any> = {
      rating:     { averageRating: -1 },
      price_asc:  { hourlyRate: 1 },
      price_desc: { hourlyRate: -1 },
      relevance:  { averageRating: -1, totalReviews: -1 },
    };
    const mongoSort = sortMap[sort] ?? sortMap.relevance;

    // ── Build filter ──────────────────────────────────────────────────────────
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let filter: Record<string, any>;

    if (words.length === 0) {
      // No query — return all with extra filters only
      filter = extraFilters.length === 1
        ? extraFilters[0]
        : { $and: extraFilters };
    } else {
      // 1. Text-based conditions: each word must match at least one field
      const textConditions = words.map(word => ({
        $or: [
          { title:    { $regex: word, $options: "i" } },
          { bio:      { $regex: word, $options: "i" } },
          { skills:   { $elemMatch: { $regex: word, $options: "i" } } },
          { location: { $regex: word, $options: "i" } },
        ],
      }));

      const textFilter = { $and: [...extraFilters, ...textConditions] };

      // 2. Name-based: look up users whose names contain any query word
      //    so searching "Vihan" or "Rohit" finds that person's profile
      let nameFilter = null;
      if (mongoose.connection.db) {
        const usersCol = mongoose.connection.db.collection("users");
        const nameMatchUsers = await usersCol
          .find(
            { $or: words.map(w => ({ name: { $regex: w, $options: "i" } })) },
            { projection: { _id: 1 } }
          )
          .limit(50)
          .toArray();

        if (nameMatchUsers.length > 0) {
          const nameUserIds = nameMatchUsers.map(u => u._id);
          nameFilter = { $and: [...extraFilters, { userId: { $in: nameUserIds } }] };
        }
      }

      // 3. Combine: results matching text OR results matching name
      filter = nameFilter
        ? { $or: [textFilter, nameFilter] }
        : textFilter;
    }

    // ── Query ─────────────────────────────────────────────────────────────────
    const [docs, total] = await Promise.all([
      Freelancer.find(filter)
        .sort(mongoSort)
        .skip(skip)
        .limit(limit)
        .select("-embedding")
        .lean(),
      Freelancer.countDocuments(filter),
    ]);

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        aiMatched: false,
        query:     q || null,
        results:   docs.map(f => ({
          id:            String(f._id),
          userId:        String(f.userId),
          title:         f.title,
          bio:           f.bio,
          skills:        f.skills,
          hourlyRate:    f.hourlyRate,
          location:      f.location,
          experience:    f.experience,
          avatarUrl:     f.avatarUrl ??
                         `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(f.title)}`,
          isAvailable:   f.isAvailable,
          averageRating: f.averageRating,
          totalReviews:  f.totalReviews,
          portfolioUrl:  f.portfolioUrl ?? null,
          aiMatched:     false,
          score:         null,
          user:          null,
        })),
        pagination: { total, page, limit, pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    console.error("[/api/search]", err);
    return NextResponse.json<ApiResponse>(
      { success: false, error: "Search failed. Please try again." },
      { status: 500 }
    );
  }
}
