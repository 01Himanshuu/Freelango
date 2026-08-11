import Link from "next/link";
import { Zap, Globe, Code2, Users, Heart } from "lucide-react";

const CATEGORIES = ["Web Dev", "Design", "Video", "Marketing", "Writing", "Data Science", "Mobile Dev"];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0a0a0a] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                <Zap size={16} className="text-white fill-white" />
              </div>
              <span className="text-lg font-bold">Free<span className="gradient-text">lango</span></span>
            </Link>
            <p className="text-neutral-500 text-sm max-w-xs leading-relaxed">
              India&apos;s first AI-powered freelancer marketplace. Find the right talent using plain English — no more guesswork.
            </p>
            <div className="flex gap-3 mt-5">
              {[Globe, Code2, Users].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/[0.08] flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/10 transition-all">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Categories</h4>
            <ul className="space-y-2.5">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <Link href={`/search?category=${encodeURIComponent(c)}`} className="text-neutral-500 hover:text-orange-400 text-sm transition-colors">
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2.5">
              {[
                { href: "/search", label: "Find Freelancers" },
                { href: "/join", label: "Join as Freelancer" },
                { href: "/dashboard", label: "Dashboard" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-neutral-500 hover:text-orange-400 text-sm transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-neutral-600 text-xs">© {new Date().getFullYear()} Freelango. All rights reserved.</p>
          <p className="text-neutral-600 text-xs flex items-center gap-1">
            Made with <Heart size={11} className="text-orange-500 fill-orange-500" /> in India
          </p>
        </div>
      </div>
    </footer>
  );
}
