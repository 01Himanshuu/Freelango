"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, Sparkles, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FreelancerCard from "@/components/FreelancerCard";
import axios from "axios";

const CATEGORIES = ["All", "Web Dev", "Design", "Video", "Marketing", "Writing", "Data Science", "Mobile Dev"];
const CITIES = ["All Cities", "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Kolkata", "Remote"];

interface Freelancer {
  id: string; title: string; bio: string; skills: string[];
  hourlyRate: number; location: string; avatarUrl?: string;
  averageRating: number; totalReviews: number; isAvailable: boolean;
  aiMatched?: boolean; score?: number;
  user?: { name: string; email: string } | null;
}

// Skeleton card
function SkeletonCard() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="flex gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-[var(--border)]" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-[var(--border)] rounded w-2/3" />
          <div className="h-3 bg-[var(--border)] rounded w-1/2" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-[var(--border)] rounded" />
        <div className="h-3 bg-[var(--border)] rounded w-4/5" />
      </div>
      <div className="flex gap-2 mb-4">
        {[1,2,3].map(i => <div key={i} className="h-5 w-16 bg-[var(--border)] rounded-full" />)}
      </div>
      <div className="flex justify-between pt-3 border-t border-[var(--border)]">
        <div className="h-4 w-20 bg-[var(--border)] rounded" />
        <div className="h-4 w-24 bg-[var(--border)] rounded" />
      </div>
    </div>
  );
}

// Empty state
function EmptyState({ query }: { query: string }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mb-4">
        <Search size={24} className="text-[var(--muted)]" />
      </div>
      <h3 className="text-[var(--foreground)] font-semibold mb-2">No freelancers found</h3>
      <p className="text-[var(--muted)] text-sm max-w-xs">
        {query
          ? `No results for "${query}". Try different keywords or remove filters.`
          : "Try searching for a skill, name or category above."}
      </p>
    </div>
  );
}

// Error state
function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  const isNetwork = error.toLowerCase().includes("reach") || error.toLowerCase().includes("network");
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
        <span className="text-2xl">⚠️</span>
      </div>
      <h3 className="text-[var(--foreground)] font-semibold mb-2">
        {isNetwork ? "Connection Issue" : "Something went wrong"}
      </h3>
      <p className="text-[var(--muted)] text-sm max-w-xs mb-5 leading-relaxed">
        {isNetwork
          ? "Could not connect to the database. Check your internet connection and try again."
          : error}
      </p>
      <button onClick={onRetry}
        className="btn-primary text-sm px-5 py-2">
        Try Again
      </button>
    </div>
  );
}

function SearchInner() {
  const router = useRouter();
  const params = useSearchParams();

  const [query, setQuery]         = useState(params.get("q") ?? "");
  const [inputVal, setInputVal]   = useState(params.get("q") ?? "");
  const [category, setCategory]   = useState(params.get("category") ?? "All");
  const [city, setCity]           = useState("All Cities");
  const [maxPrice, setMaxPrice]   = useState(100000);
  const [priceDisplay, setPriceDisplay] = useState(100000);
  const [sort, setSort]           = useState("relevance");
  const [results, setResults]     = useState<Freelancer[]>([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [aiMatched, setAiMatched] = useState(false);
  const [total, setTotal]         = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const fetchResults = useCallback(async (q: string, cat: string, c: string, price: number, s: string) => {
    setLoading(true);
    setError("");
    try {
      const p = new URLSearchParams();
      if (q)                       p.set("q", q);
      if (cat && cat !== "All")    p.set("category", cat);
      if (c && c !== "All Cities") p.set("city", c);
      if (price < 100000)          p.set("maxPrice", String(price));
      p.set("sort", s);
      p.set("limit", "12");

      const res = await axios.get(`/api/search?${p.toString()}`);
      if (res.data.success) {
        setResults(res.data.data?.results ?? []);
        setTotal(res.data.data?.pagination?.total ?? 0);
        setAiMatched(res.data.data?.aiMatched ?? false);
      } else {
        setError(res.data.error ?? "Search failed");
        setResults([]);
      }
    } catch (e) {
      setError("Could not reach search API. Is the dev server running?");
      console.error(e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount + whenever filters change
  useEffect(() => {
    fetchResults(query, category, city, maxPrice, sort);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, city, maxPrice, sort]);

  function handleSearch() {
    const q = inputVal.trim();
    setQuery(q);
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`, { scroll: false });
    else   router.push("/search", { scroll: false });
  }

  return (
    <>
      <Navbar />
      <main className="pt-20 min-h-screen bg-[var(--background)]">
        {/* Search bar */}
        <div className="border-b border-[var(--border)] bg-[var(--surface)] sticky top-16 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex gap-2">
            <div className="relative flex-1 flex items-center bg-[var(--input-bg)] border border-[var(--border)] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-orange-500/40 focus-within:border-orange-500/50 transition-all">
              <Search size={16} className="absolute left-3 text-[var(--muted)]" />
              <input
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Search freelancers..."
                className="w-full bg-transparent py-2.5 pl-9 pr-3 text-[var(--foreground)] placeholder-[var(--muted)] text-sm outline-none"
              />
              {inputVal && (
                <button onClick={() => { setInputVal(""); setQuery(""); }} className="pr-3 text-[var(--muted)] hover:text-[var(--foreground)]">
                  <X size={14} />
                </button>
              )}
            </div>
            <button onClick={handleSearch} className="btn-primary text-sm px-4 flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles size={13} /> Search
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl border transition-all ${showFilters ? "bg-orange-500/10 border-orange-500/30 text-orange-400" : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]"}`}
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>

          {/* Filters panel */}
          {showFilters && (
            <div className="border-t border-[var(--border)] bg-[var(--surface)]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap gap-6 items-end">
                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[var(--muted)] font-medium">Category</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(c => (
                      <button key={c} onClick={() => setCategory(c)}
                        className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                          category === c
                            ? "bg-orange-500/10 border-orange-500/30 text-orange-400"
                            : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-light)]"
                        }`}>{c}</button>
                    ))}
                  </div>
                </div>

                {/* City */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[var(--muted)] font-medium">City</label>
                  <select value={city} onChange={e => setCity(e.target.value)}
                    className="text-sm bg-[var(--surface-2)] border border-[var(--border)] text-[var(--foreground)] rounded-lg px-3 py-1.5 outline-none focus:border-orange-500/50">
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Max price */}
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                  <label className="text-xs text-[var(--muted)] font-medium">
                    Max Price: <span className="text-orange-400 font-semibold">₹{priceDisplay.toLocaleString("en-IN")}/hr</span>
                  </label>
                  <input type="range" min={500} max={100000} step={500} value={priceDisplay}
                    onChange={e => setPriceDisplay(Number(e.target.value))}
                    onMouseUp={e => setMaxPrice(Number((e.target as HTMLInputElement).value))}
                    onTouchEnd={e => setMaxPrice(Number((e.target as HTMLInputElement).value))}
                    className="accent-orange-500 cursor-pointer" />
                  <div className="flex justify-between text-[10px] text-[var(--muted)]">
                    <span>₹500</span><span>Any price</span>
                  </div>
                </div>

                {/* Sort */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[var(--muted)] font-medium">Sort by</label>
                  <select value={sort} onChange={e => setSort(e.target.value)}
                    className="text-sm bg-[var(--surface-2)] border border-[var(--border)] text-[var(--foreground)] rounded-lg px-3 py-1.5 outline-none focus:border-orange-500/50">
                    <option value="relevance">Relevance</option>
                    <option value="rating">Top Rated</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Result meta */}
          <div className="flex items-center gap-3 mb-6">
            {loading ? (
              <div className="flex items-center gap-2 text-[var(--muted)] text-sm">
                <Loader2 size={14} className="animate-spin" /> Searching...
              </div>
            ) : (
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[var(--muted)] text-sm">
                  <span className="text-[var(--foreground)] font-semibold">{total}</span> freelancers found
                  {query && <> for <span className="text-orange-400">&quot;{query}&quot;</span></>}
                </span>
                {aiMatched && (
                  <span className="flex items-center gap-1 text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-full">
                    <Sparkles size={10} /> AI Matched
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : error
                ? <ErrorState error={error} onRetry={() => fetchResults(query, category, city, maxPrice, sort)} />
                : results.length === 0
                  ? <EmptyState query={query} />
                  : results.map(f => <FreelancerCard key={f.id} {...f} />)
            }
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Loader2 size={28} className="animate-spin text-orange-500" />
      </div>
    }>
      <SearchInner />
    </Suspense>
  );
}

