"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Zap, Star, Search, Sparkles, Shield, Clock, TrendingUp, ChevronRight } from "lucide-react";
import axios from "axios";
import FreelancerCard from "@/components/FreelancerCard";
import Navbar from "@/components/Navbar";

// ── Particle star field ───────────────────────────────────────────────────────
function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const stars: { x: number; y: number; r: number; o: number; speed: number }[] = [];

    function resize() {
      if (!canvas) return;
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function init() {
      stars.length = 0;
      for (let i = 0; i < 180; i++) {
        stars.push({
          x:     Math.random() * (canvas?.width ?? window.innerWidth),
          y:     Math.random() * (canvas?.height ?? window.innerHeight),
          r:     Math.random() * 1.2 + 0.2,
          o:     Math.random(),
          speed: Math.random() * 0.004 + 0.002,
        });
      }
    }

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.o += s.speed;
        if (s.o > 1) { s.o = 0; s.x = Math.random() * canvas.width; s.y = Math.random() * canvas.height; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.o * 0.7})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    }

    resize();
    init();
    draw();
    window.addEventListener("resize", () => { resize(); init(); });
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", () => {}); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
}

// ── Floating stat card ────────────────────────────────────────────────────────
interface StatCardProps {
  className?: string;
  children: React.ReactNode;
}
function FloatCard({ className = "", children }: StatCardProps) {
  return (
    <div className={`absolute backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-2xl ${className}`}
      style={{ background: "rgba(15,10,20,0.7)" }}>
      {children}
    </div>
  );
}

// ── Featured freelancer ───────────────────────────────────────────────────────
interface Freelancer {
  id: string; title: string; bio: string; skills: string[];
  hourlyRate: number; location: string; avatarUrl?: string;
  averageRating: number; totalReviews: number; isAvailable: boolean;
}

// ── Main landing page ─────────────────────────────────────────────────────────
export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [featured, setFeatured] = useState<Freelancer[]>([]);
  const [typed, setTyped] = useState("");
  const placeholders = ["React developer under ₹3000", "UI designer for my startup", "Video editor in Bangalore", "SEO expert for e-commerce", "Python developer near Delhi"];
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [charIdx, setCharIdx] = useState(0);

  // Typewriter effect
  useEffect(() => {
    const current = placeholders[placeholderIdx];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (charIdx < current.length) {
          setTyped(current.slice(0, charIdx + 1));
          setCharIdx(c => c + 1);
        } else {
          setTimeout(() => setIsDeleting(true), 1800);
        }
      } else {
        if (charIdx > 0) {
          setTyped(current.slice(0, charIdx - 1));
          setCharIdx(c => c - 1);
        } else {
          setIsDeleting(false);
          setPlaceholderIdx(i => (i + 1) % placeholders.length);
        }
      }
    }, isDeleting ? 35 : 65);
    return () => clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charIdx, isDeleting, placeholderIdx]);

  useEffect(() => {
    axios.get("/api/freelancers/featured?limit=4")
      .then(r => setFeatured(r.data?.data?.freelancers ?? []))
      .catch(() => {});
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    else router.push("/search");
  }

  return (
    <>
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(249,115,22,0.12) 0%, rgba(8,4,12,0) 70%), #08040c" }}>

        <StarField />

        {/* Glowing arc */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none" style={{ zIndex: 1 }}>
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-t-full border border-orange-500/10" />
          {/* Mid ring */}
          <div className="absolute inset-[40px] rounded-t-full border border-orange-500/15" />
          {/* Inner ring */}
          <div className="absolute inset-[80px] rounded-t-full border border-orange-500/20" />
          {/* Glow fill */}
          <div className="absolute inset-0 rounded-t-full"
            style={{ background: "radial-gradient(ellipse 100% 60% at 50% 100%, rgba(249,115,22,0.18) 0%, rgba(234,88,12,0.08) 50%, transparent 70%)" }} />
          {/* Hot center */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120px] h-[60px] rounded-t-full"
            style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(249,115,22,0.6) 0%, transparent 70%)", filter: "blur(12px)" }} />
        </div>

        {/* Floating cards — LEFT */}
        <FloatCard className="left-[5%] top-[28%] w-52 hidden lg:block animate-float">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-full bg-orange-500/20 flex items-center justify-center">
              <TrendingUp size={12} className="text-orange-400" />
            </div>
            <span className="text-xs text-white/50">This week</span>
          </div>
          <div className="text-2xl font-bold text-white mb-0.5">127</div>
          <div className="text-xs text-white/40">New hire requests</div>
          <div className="mt-3 flex gap-1">
            {[40,65,45,80,55,90,70].map((h,i) => (
              <div key={i} className="flex-1 rounded-sm bg-orange-500/20 relative overflow-hidden">
                <div className="absolute bottom-0 w-full bg-orange-500/60 rounded-sm transition-all"
                  style={{ height: `${h}%`, animationDelay: `${i*0.1}s` }} />
              </div>
            ))}
          </div>
          <div className="h-8 mt-1" />
        </FloatCard>

        <FloatCard className="left-[3%] top-[52%] w-44 hidden lg:block animate-float" style={{ animationDelay: "1s" } as React.CSSProperties}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <Shield size={13} className="text-green-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Verified</div>
              <div className="text-[10px] text-white/40">All freelancers</div>
            </div>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400" />
          </div>
          <div className="text-[10px] text-white/40 mt-1">82% verified profiles</div>
        </FloatCard>

        {/* Floating cards — RIGHT */}
        <FloatCard className="right-[5%] top-[28%] w-52 hidden lg:block animate-float" style={{ animationDelay: "0.5s" } as React.CSSProperties}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-orange-500/20 flex items-center justify-center">
              <Star size={13} className="text-orange-400 fill-orange-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Top Rated</div>
              <div className="text-[10px] text-white/40">Recent project</div>
            </div>
          </div>
          <div className="text-lg font-bold text-white">₹4,200/hr</div>
          <div className="text-xs text-white/40 mb-2">UI/UX Designer · Mumbai</div>
          <div className="flex gap-0.5">
            {[1,2,3,4,5].map(s => <Star key={s} size={10} className="text-orange-400 fill-orange-400" />)}
          </div>
          <div className="text-[10px] text-white/30 mt-1">5.0 · 48 reviews</div>
        </FloatCard>

        <FloatCard className="right-[3%] top-[52%] w-44 hidden lg:block animate-float" style={{ animationDelay: "1.5s" } as React.CSSProperties}>
          <div className="flex items-center gap-2 mb-2">
            <Clock size={13} className="text-orange-400" />
            <span className="text-xs text-white/50">Response time</span>
          </div>
          <div className="text-xl font-bold text-white">&lt; 2 hrs</div>
          <div className="text-[10px] text-white/40 mt-1">Average first reply</div>
          <div className="mt-2 flex gap-1 items-end">
            {[3,5,4,8,6,9,7].map((v,i) => (
              <div key={i} className="flex-1 rounded-sm" style={{ height: `${v*4}px`, background: `rgba(249,115,22,${0.2 + i*0.08})` }} />
            ))}
          </div>
        </FloatCard>

        {/* Hero content */}
        <div className="relative text-center px-4 max-w-4xl mx-auto" style={{ zIndex: 2 }}>
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-xs text-white/60 mb-8 backdrop-blur-sm">
            <Sparkles size={11} className="text-orange-400" />
            India&apos;s smartest freelancer marketplace is here
            <ChevronRight size={11} />
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-6 tracking-tight">
            Find Indian Freelancers<br />
            <span style={{
              background: "linear-gradient(135deg, #f97316 0%, #fbbf24 50%, #f97316 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              Who Get You
            </span>
          </h1>

          <p className="text-white/50 text-lg sm:text-xl mb-10 max-w-xl mx-auto leading-relaxed">
            Describe what you need in plain English.<br />Our AI finds the perfect match instantly.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-8">
            <div className="relative flex items-center rounded-2xl overflow-hidden border border-white/10 backdrop-blur-xl shadow-2xl"
              style={{ background: "rgba(15,10,20,0.8)" }}>
              <Search size={18} className="absolute left-5 text-white/30 pointer-events-none" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={typed + "|"}
                className="flex-1 bg-transparent py-4 pl-14 pr-4 text-white placeholder-white/25 text-base outline-none"
              />
              <button type="submit"
                className="m-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{ background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
                Search <ArrowRight size={14} />
              </button>
            </div>
          </form>

          {/* Quick category pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {["React Developer", "UI Designer", "Video Editor", "SEO Expert", "Python Dev"].map(cat => (
              <button key={cat} onClick={() => router.push(`/search?q=${encodeURIComponent(cat)}`)}
                className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:border-orange-500/40 hover:text-orange-400 transition-all backdrop-blur-sm"
                style={{ background: "rgba(255,255,255,0.03)" }}>
                {cat}
              </button>
            ))}
          </div>

          {/* CTA row */}
          <div className="flex items-center justify-center gap-6">
            <Link href="/search" className="flex items-center gap-2 text-white font-medium text-sm hover:text-orange-400 transition-colors">
              Browse Talent <ArrowRight size={14} />
            </Link>
            <div className="w-px h-4 bg-white/10" />
            <Link href="/join" className="flex items-center gap-2 text-white/50 text-sm hover:text-white transition-colors">
              <Zap size={13} className="text-orange-400" /> Join as Freelancer
            </Link>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, transparent, #08040c)", zIndex: 3 }} />
      </section>

      {/* ── STATS BAR ────────────────────────────────────────────────── */}
      <section className="relative py-8 border-y border-white/[0.04]"
        style={{ background: "rgba(249,115,22,0.03)" }}>
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: "30+", label: "Vetted Freelancers" },
            { value: "8",   label: "Skill Categories" },
            { value: "₹500", label: "Starts at per hour" },
            { value: "< 2hr", label: "Avg Response Time" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-2xl font-bold text-white mb-1">{value}</div>
              <div className="text-xs text-white/40">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section className="py-24 px-4" style={{ background: "#08040c" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-1.5 text-xs text-orange-400 mb-5">
              <Sparkles size={11} /> Why Freelango
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Built for the Indian<br />freelance economy
            </h2>
            <p className="text-white/40 max-w-md mx-auto text-sm leading-relaxed">
              Unlike international platforms, we understand Indian work culture, pricing in INR, and local talent pools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Search,
                title: "Describe in Plain Hindi or English",
                desc: "Type \"React developer under ₹3000 in Pune\" — our smart search understands context, not just keywords.",
                accent: "from-orange-500/20 to-amber-500/5",
              },
              {
                icon: Shield,
                title: "Verified Indian Talent",
                desc: "Every freelancer is manually reviewed. Work with professionals who understand Indian startup culture.",
                accent: "from-blue-500/20 to-cyan-500/5",
              },
              {
                icon: Star,
                title: "Pay in INR, No Hidden Fees",
                desc: "Transparent pricing in Indian Rupees. No dollar conversion surprises or international transfer fees.",
                accent: "from-green-500/20 to-emerald-500/5",
              },
            ].map(({ icon: Icon, title, desc, accent }) => (
              <div key={title} className="relative rounded-2xl border border-white/[0.06] p-6 overflow-hidden group hover:border-orange-500/20 transition-all"
                style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mb-4">
                    <Icon size={18} className="text-orange-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2 text-sm">{title}</h3>
                  <p className="text-white/40 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED FREELANCERS ─────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="py-24 px-4" style={{ background: "linear-gradient(to bottom, #08040c, #0c0610)" }}>
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-1.5 text-xs text-orange-400 mb-4">
                  <Star size={11} className="fill-orange-400" /> Top Talent
                </div>
                <h2 className="text-3xl font-bold text-white">Featured Freelancers</h2>
                <p className="text-white/40 text-sm mt-2">Handpicked based on ratings and reviews</p>
              </div>
              <Link href="/search" className="hidden md:flex items-center gap-1.5 text-sm text-white/40 hover:text-orange-400 transition-colors">
                View all <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featured.map(f => <FreelancerCard key={f.id} {...f} />)}
            </div>

            <div className="text-center mt-10">
              <Link href="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-orange-500/30 text-orange-400 text-sm font-medium hover:bg-orange-500/10 transition-all">
                Browse all freelancers <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── CATEGORIES ───────────────────────────────────────────────── */}
      <section className="py-24 px-4" style={{ background: "#0c0610" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Browse by Category</h2>
            <p className="text-white/40 text-sm">Find specialists across every digital discipline</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { name: "Web Dev",      emoji: "⚡", count: "8 freelancers",  q: "web developer" },
              { name: "UI/UX Design", emoji: "🎨", count: "6 freelancers",  q: "designer" },
              { name: "Video",        emoji: "🎬", count: "5 freelancers",  q: "video editor" },
              { name: "Marketing",    emoji: "📈", count: "4 freelancers",  q: "marketing" },
              { name: "Writing",      emoji: "✍️", count: "4 freelancers",  q: "writer" },
              { name: "Data Science", emoji: "🧠", count: "3 freelancers",  q: "data science" },
              { name: "Mobile Dev",   emoji: "📱", count: "3 freelancers",  q: "mobile developer" },
              { name: "Explore All",  emoji: "🔍", count: "30+ freelancers", q: "" },
            ].map(({ name, emoji, count, q }) => (
              <button key={name} onClick={() => router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search")}
                className="group relative rounded-2xl border border-white/[0.06] p-5 text-left overflow-hidden hover:border-orange-500/30 transition-all"
                style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 to-orange-500/0 group-hover:from-orange-500/8 group-hover:to-transparent transition-all" />
                <div className="relative">
                  <div className="text-2xl mb-3">{emoji}</div>
                  <div className="text-white font-medium text-sm mb-1">{name}</div>
                  <div className="text-white/30 text-xs">{count}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────── */}
      <section className="py-24 px-4" style={{ background: "linear-gradient(to bottom, #0c0610, #08040c)" }}>
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative rounded-3xl border border-orange-500/20 p-12 overflow-hidden"
            style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.15) 0%, rgba(8,4,12,0) 70%), rgba(255,255,255,0.02)" }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            <Zap size={28} className="text-orange-400 mx-auto mb-4" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Are you a freelancer?
            </h2>
            <p className="text-white/40 text-sm mb-8 max-w-md mx-auto leading-relaxed">
              Join 30+ Indian freelancers already on Freelango. Get discovered by clients looking for exactly your skills.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/join"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg, #f97316, #ea580c)" }}>
                Create Free Profile <ArrowRight size={14} />
              </Link>
              <Link href="/search"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-white/60 text-sm hover:border-white/20 hover:text-white transition-all"
                style={{ background: "rgba(255,255,255,0.03)" }}>
                Browse as Client
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.04] py-10 px-4" style={{ background: "#08040c" }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
              <Zap size={12} className="text-white fill-white" />
            </div>
            <span className="text-white/60 text-sm font-medium">Freelango</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-white/30">
            {["Find Talent", "Join as Freelancer", "Categories", "About"].map(l => (
              <Link key={l} href={l === "Find Talent" ? "/search" : l === "Join as Freelancer" ? "/join" : "#"}
                className="hover:text-white/60 transition-colors">{l}</Link>
            ))}
          </div>
          <p className="text-xs text-white/20">© 2025 Freelango · Made with ❤️ in India</p>
        </div>
      </footer>
    </>
  );
}
