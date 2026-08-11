"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles } from "lucide-react";

const EXAMPLE_QUERIES = [
  "React developer under ₹2000/hr",
  "Logo designer for my startup",
  "Video editor for YouTube channel",
  "Python ML engineer in Bangalore",
];

export default function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  function handleSearch(q?: string) {
    const finalQ = q ?? query;
    if (!finalQ.trim()) return;
    router.push(`/search?q=${encodeURIComponent(finalQ.trim())}`);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Search input */}
      <div className={`relative flex items-center rounded-2xl transition-all duration-200 ${
        focused
          ? "ring-2 ring-orange-500/50 shadow-[0_0_40px_rgba(249,115,22,0.2)]"
          : "ring-1 ring-white/10"
      } bg-[#141414]`}>
        <Search size={20} className="absolute left-4 text-neutral-500 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Describe what you need in plain English..."
          className="w-full bg-transparent py-4 pl-12 pr-4 text-white placeholder-neutral-500 text-base outline-none rounded-2xl"
        />
        <button
          onClick={() => handleSearch()}
          className="m-1.5 shrink-0 btn-primary flex items-center gap-2 text-sm whitespace-nowrap"
        >
          <Sparkles size={14} />
          AI Search
        </button>
      </div>

      {/* Example chips */}
      <div className="mt-3 flex flex-wrap gap-2 justify-center">
        <span className="text-xs text-neutral-600">Try:</span>
        {EXAMPLE_QUERIES.map((q) => (
          <button
            key={q}
            onClick={() => handleSearch(q)}
            className="text-xs text-neutral-500 hover:text-orange-400 hover:bg-orange-500/10 px-3 py-1 rounded-full border border-white/[0.06] hover:border-orange-500/20 transition-all"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
