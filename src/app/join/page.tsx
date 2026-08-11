"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Zap, ArrowRight, ArrowLeft, Check, Eye, EyeOff, Plus, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";

const CATEGORIES = ["Web Dev", "Design", "Video", "Marketing", "Writing", "Data Science", "Mobile Dev"];
const CITIES = ["Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Remote"];
const SKILL_SUGGESTIONS: Record<string, string[]> = {
  "Web Dev":      ["React", "Next.js", "Node.js", "TypeScript", "MongoDB", "PostgreSQL", "Python", "FastAPI"],
  "Design":       ["Figma", "UI Design", "UX Research", "Illustrator", "Photoshop", "Canva", "Brand Identity"],
  "Video":        ["Premiere Pro", "After Effects", "DaVinci Resolve", "Motion Graphics", "CapCut", "Color Grading"],
  "Marketing":    ["SEO", "Google Ads", "Meta Ads", "Social Media", "Content Strategy", "Email Marketing"],
  "Writing":      ["Blog Writing", "Copywriting", "Technical Writing", "SEO Content", "UX Writing"],
  "Data Science": ["Python", "Machine Learning", "SQL", "Power BI", "Pandas", "TensorFlow", "Tableau"],
  "Mobile Dev":   ["React Native", "Flutter", "iOS", "Android", "Firebase", "Expo"],
};

interface FormData {
  // Step 1
  name: string; email: string; password: string;
  // Step 2
  title: string; category: string; bio: string; location: string;
  hourlyRate: string; experience: string;
  // Step 3
  skills: string[]; portfolioUrl: string; githubUrl: string; linkedinUrl: string;
}

const INIT: FormData = {
  name: "", email: "", password: "",
  title: "", category: "", bio: "", location: "", hourlyRate: "", experience: "1",
  skills: [], portfolioUrl: "", githubUrl: "", linkedinUrl: "",
};

const STEPS = ["Account", "Profile", "Skills & Links"];

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep]           = useState(0);
  const [form, setForm]           = useState<FormData>(INIT);
  const [showPass, setShowPass]   = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading]     = useState(false);
  const [errors, setErrors]       = useState<Partial<FormData>>({});

  function set(key: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: "" }));
  }

  function addSkill(skill: string) {
    const s = skill.trim();
    if (!s || form.skills.includes(s) || form.skills.length >= 12) return;
    setForm(prev => ({ ...prev, skills: [...prev.skills, s] }));
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setForm(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  }

  function validateStep(): boolean {
    const errs: Partial<FormData> = {};
    if (step === 0) {
      if (!form.name.trim())  errs.name = "Name is required";
      if (!form.email.trim() || !form.email.includes("@")) errs.email = "Valid email required";
      if (form.password.length < 8) errs.password = "Min 8 characters";
    }
    if (step === 1) {
      if (!form.title.trim()) errs.title = "Title is required";
      if (!form.category)     errs.category = "Pick a category";
      if (form.bio.trim().length < 50) errs.bio = "Bio must be at least 50 characters";
      if (!form.location)     errs.location = "Select your city";
      if (!form.hourlyRate || parseInt(form.hourlyRate) < 100) errs.hourlyRate = "Min ₹100/hr";
    }
    if (step === 2) {
      if (form.skills.length < 2) errs.skills = "Add at least 2 skills" as unknown as string[];
    }
    setErrors(errs as Partial<FormData>);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (validateStep()) setStep(s => s + 1);
  }

  async function submit() {
    if (!validateStep()) return;
    setLoading(true);
    try {
      // 1. Register user — this sets an HTTP-only auth cookie automatically
      const regRes = await axios.post("/api/auth/register", {
        name:     form.name,
        email:    form.email,
        password: form.password,
        role:     "freelancer",
      });

      if (!regRes.data?.success) {
        throw new Error(regRes.data?.error ?? "Registration failed");
      }

      // 2. Create freelancer profile — cookie is sent automatically by browser
      const profileRes = await axios.post("/api/freelancers", {
        title:        form.title,
        bio:          form.bio,
        skills:       form.skills,
        hourlyRate:   parseInt(form.hourlyRate),
        location:     form.location,
        experience:   parseInt(form.experience),
        portfolioUrl: form.portfolioUrl || undefined,
        githubUrl:    form.githubUrl    || undefined,
        linkedinUrl:  form.linkedinUrl  || undefined,
      });

      if (!profileRes.data?.success) {
        throw new Error(profileRes.data?.error ?? "Profile creation failed");
      }

      toast.success("Profile created! Welcome to Freelango 🎉");
      router.push(`/welcome?name=${encodeURIComponent(form.name)}`);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error ?? err.message
        : (err instanceof Error ? err.message : "Something went wrong");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = SKILL_SUGGESTIONS[form.category] ?? [];

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center px-4 py-12">
      {/* Header */}
      <Link href="/" className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
          <Zap size={16} className="text-white fill-white" />
        </div>
        <span className="text-lg font-bold text-[var(--foreground)]">
          Free<span className="gradient-text">lango</span>
        </span>
      </Link>

      {/* Card */}
      <div className="w-full max-w-lg">
        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                i < step  ? "bg-orange-500 text-white" :
                i === step ? "bg-orange-500/20 border-2 border-orange-500 text-orange-400" :
                             "bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted)]"
              }`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${i === step ? "text-[var(--foreground)]" : "text-[var(--muted)]"}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`h-px flex-1 transition-all ${i < step ? "bg-orange-500" : "bg-[var(--border)]"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="card p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-1">
            {step === 0 && "Create Your Account"}
            {step === 1 && "Build Your Profile"}
            {step === 2 && "Skills & Links"}
          </h1>
          <p className="text-[var(--muted)] text-sm mb-6">
            {step === 0 && "Join 30+ freelancers already on Freelango"}
            {step === 1 && "Help clients find you with the right info"}
            {step === 2 && "Add your skills and portfolio links"}
          </p>

          {/* ── STEP 0: Account ─────────────────────────────────────── */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Full Name</label>
                <input
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  placeholder="Rohan Sharma"
                  className="input-field"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => set("email", e.target.value)}
                  placeholder="rohan@example.com"
                  className="input-field"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={e => set("password", e.target.value)}
                    placeholder="Min 8 characters"
                    className="input-field pr-10"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--foreground)]">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
              </div>
            </div>
          )}

          {/* ── STEP 1: Profile ─────────────────────────────────────── */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Professional Title</label>
                <input
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  placeholder="e.g. Senior React Developer"
                  className="input-field"
                />
                {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(c => (
                    <button key={c} type="button" onClick={() => set("category", c)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                        form.category === c
                          ? "bg-orange-500/10 border-orange-500/40 text-orange-400"
                          : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-light)]"
                      }`}>{c}</button>
                  ))}
                </div>
                {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">
                  Bio <span className="text-[var(--muted)]">({form.bio.length}/500)</span>
                </label>
                <textarea
                  value={form.bio}
                  onChange={e => set("bio", e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Tell clients about your experience, what you specialise in, and what makes you stand out..."
                  className="input-field resize-none"
                />
                {errors.bio && <p className="text-red-400 text-xs mt-1">{errors.bio}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">City</label>
                  <select value={form.location} onChange={e => set("location", e.target.value)} className="input-field">
                    <option value="">Select city...</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.location && <p className="text-red-400 text-xs mt-1">{errors.location}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Hourly Rate (₹)</label>
                  <input
                    type="number"
                    value={form.hourlyRate}
                    onChange={e => set("hourlyRate", e.target.value)}
                    placeholder="e.g. 1500"
                    min={100}
                    className="input-field"
                  />
                  {errors.hourlyRate && <p className="text-red-400 text-xs mt-1">{errors.hourlyRate}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Years of Experience</label>
                <input
                  type="range" min={1} max={20} value={form.experience}
                  onChange={e => set("experience", e.target.value)}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-[var(--muted)] mt-1">
                  <span>1 yr</span>
                  <span className="text-orange-400 font-semibold">{form.experience} {form.experience === "1" ? "year" : "years"}</span>
                  <span>20 yrs</span>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 2: Skills ──────────────────────────────────────── */}
          {step === 2 && (
            <div className="space-y-5">
              {/* Skill suggestions */}
              {suggestions.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-2">Suggested for {form.category}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map(s => (
                      <button key={s} type="button" onClick={() => addSkill(s)}
                        disabled={form.skills.includes(s)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                          form.skills.includes(s)
                            ? "bg-orange-500/10 border-orange-500/30 text-orange-400 cursor-default"
                            : "border-[var(--border)] text-[var(--muted)] hover:border-orange-500/30 hover:text-orange-400"
                        }`}>{s}</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom skill input */}
              <div>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1.5">Add Custom Skill</label>
                <div className="flex gap-2">
                  <input
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill(skillInput))}
                    placeholder="e.g. GraphQL, Figma..."
                    className="input-field flex-1"
                  />
                  <button type="button" onClick={() => addSkill(skillInput)} className="btn-primary px-3">
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Selected skills */}
              {form.skills.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[var(--muted)] mb-2">
                    Selected Skills ({form.skills.length}/12)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {form.skills.map(s => (
                      <span key={s} className="flex items-center gap-1 tag pr-1.5">
                        {s}
                        <button type="button" onClick={() => removeSkill(s)}
                          className="ml-1 text-orange-400/60 hover:text-red-400 transition-colors">
                          <X size={11} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {errors.skills && <p className="text-red-400 text-xs">{errors.skills as unknown as string}</p>}

              {/* Portfolio links */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-[var(--muted)]">Portfolio Links (optional)</label>
                <input value={form.portfolioUrl} onChange={e => set("portfolioUrl", e.target.value)}
                  placeholder="Portfolio URL (https://...)" className="input-field" />
                <input value={form.githubUrl} onChange={e => set("githubUrl", e.target.value)}
                  placeholder="GitHub URL" className="input-field" />
                <input value={form.linkedinUrl} onChange={e => set("linkedinUrl", e.target.value)}
                  placeholder="LinkedIn URL" className="input-field" />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button type="button" onClick={() => setStep(s => s - 1)}
                className="btn-secondary flex items-center gap-2 flex-1 justify-center">
                <ArrowLeft size={15} /> Back
              </button>
            )}
            {step < 2 ? (
              <button type="button" onClick={next}
                className="btn-primary flex items-center gap-2 flex-1 justify-center">
                Next <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={loading}
                className="btn-primary flex items-center gap-2 flex-1 justify-center disabled:opacity-60">
                {loading ? <><Loader2 size={15} className="animate-spin" /> Creating profile...</>
                          : <><Check size={15} /> Create Profile</>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-[var(--muted)] text-xs mt-4">
          Already have an account?{" "}
          <Link href="/search" className="text-orange-400 hover:text-orange-300 transition-colors">
            Find work →
          </Link>
        </p>
      </div>
    </div>
  );
}
