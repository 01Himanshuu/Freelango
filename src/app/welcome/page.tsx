"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Search, User, ArrowRight, Zap, Star, Sparkles } from "lucide-react";

function WelcomeContent() {
  const params = useSearchParams();
  const name = params.get("name") ?? "there";
  const firstName = name.split(" ")[0];

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center px-4 py-12">

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-12">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
          <Zap size={16} className="text-white fill-white" />
        </div>
        <span className="text-lg font-bold text-[var(--foreground)]">
          Free<span className="gradient-text">lango</span>
        </span>
      </Link>

      {/* Success card */}
      <div className="w-full max-w-md">
        <div className="card p-8 text-center">

          {/* Success icon */}
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-full bg-green-500/10 animate-ping" />
            <div className="relative w-20 h-20 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
              <CheckCircle size={36} className="text-green-400" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
            You&apos;re live, {firstName}! 🎉
          </h1>
          <p className="text-[var(--muted)] text-sm mb-8 leading-relaxed">
            Your freelancer profile is now live on Freelango. Clients can discover and contact you right now.
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { icon: Star, value: "30+", label: "Freelancers" },
              { icon: Search, value: "Live", label: "Your Profile" },
              { icon: Sparkles, value: "Free", label: "Forever" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-3">
                <Icon size={16} className="text-orange-400 mx-auto mb-1" />
                <div className="text-sm font-bold text-[var(--foreground)]">{value}</div>
                <div className="text-[10px] text-[var(--muted)]">{label}</div>
              </div>
            ))}
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col gap-3">
            <Link href="/search" className="btn-primary flex items-center justify-center gap-2 py-3">
              <Search size={16} /> Browse Other Freelancers
            </Link>
            <Link href="/" className="btn-secondary flex items-center justify-center gap-2 py-3">
              <ArrowRight size={16} /> Go to Homepage
            </Link>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-6 space-y-3">
          <p className="text-center text-xs text-[var(--muted)] font-medium uppercase tracking-wider">What&apos;s next</p>
          {[
            { icon: User, tip: "Share your profile link with clients on LinkedIn or WhatsApp" },
            { icon: Star, tip: "Complete projects to earn reviews and boost your ranking" },
            { icon: Sparkles, tip: "Keep your availability status updated to get more inquiries" },
          ].map(({ icon: Icon, tip }, i) => (
            <div key={i} className="flex items-start gap-3 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3">
              <div className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={13} className="text-orange-400" />
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="text-[var(--muted)] text-sm">Loading...</div>
      </div>
    }>
      <WelcomeContent />
    </Suspense>
  );
}
