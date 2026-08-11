import Image from "next/image";
import Link from "next/link";
import { Star, MapPin } from "lucide-react";

interface FreelancerCardProps {
  id: string;
  title: string;
  bio: string;
  skills: string[];
  hourlyRate: number;
  location: string;
  avatarUrl?: string | null;
  averageRating: number;
  totalReviews: number;
  isAvailable?: boolean;
  aiMatched?: boolean;
  score?: number | null;
  user?: { name: string; email: string } | null;
}

export default function FreelancerCard({
  id, title, bio, skills, hourlyRate, location,
  avatarUrl, averageRating, totalReviews, isAvailable,
  aiMatched, user,
}: FreelancerCardProps) {
  const displayName = user?.name ?? title.split(" ")[0];
  const shortBio = bio.length > 110 ? bio.slice(0, 110) + "…" : bio;
  const avatarSrc = avatarUrl ?? `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}`;

  return (
    <div className="card p-5 flex flex-col gap-4 group">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-[var(--surface-2)] ring-2 ring-[var(--border)]">
            <Image
              src={avatarSrc}
              alt={displayName}
              width={48}
              height={48}
              className="w-full h-full object-cover"
              unoptimized
            />
          </div>
          {isAvailable && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full ring-2 ring-[var(--card-bg)]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-[var(--foreground)] text-sm leading-tight truncate">{displayName}</h3>
          <p className="text-[var(--muted)] text-xs mt-0.5 truncate">{title}</p>
          <div className="flex items-center gap-1 mt-1">
            <MapPin size={11} className="text-[var(--muted)] shrink-0" />
            <span className="text-[var(--muted)] text-xs truncate">{location}</span>
          </div>
        </div>
        {aiMatched && (
          <span className="shrink-0 text-[10px] font-semibold bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full">
            AI Match
          </span>
        )}
      </div>

      {/* Bio */}
      <p className="text-[var(--muted)] text-xs leading-relaxed">{shortBio}</p>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5">
        {skills.slice(0, 4).map((s) => (
          <span key={s} className="tag">{s}</span>
        ))}
        {skills.length > 4 && (
          <span className="text-xs text-[var(--muted)] px-2 py-0.5">+{skills.length - 4}</span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
        <div className="flex flex-col">
          <span className="text-[var(--foreground)] font-bold text-sm">
            ₹{hourlyRate.toLocaleString("en-IN")}
            <span className="text-[var(--muted)] font-normal text-xs">/hr</span>
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            <Star size={11} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-[var(--muted)]">{averageRating.toFixed(1)}</span>
            <span className="text-xs text-[var(--muted)]">({totalReviews})</span>
          </div>
        </div>
        <Link
          href={`/freelancer/${id}`}
          className="text-xs font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-1 transition-all group-hover:gap-2 duration-200"
        >
          View Profile →
        </Link>
      </div>
    </div>
  );
}
