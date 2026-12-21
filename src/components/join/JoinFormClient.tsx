"use client";

import React, { useState } from "react";
import { CheckCircle2, FileUp, Loader2, Rocket, ShieldAlert } from "lucide-react";
import { DEPARTMENT_LABELS } from "@/lib/utils";

export function JoinFormClient({
  recruitmentOpen,
  recruitmentNotice,
}: {
  recruitmentOpen: boolean;
  recruitmentNotice: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    departmentPreference: "DEVELOPMENT",
    skillsInput: "",
    experience: "",
    portfolioUrl: "",
    githubUrl: "",
    resumeUrl: "",
    motivation: "",
  });
  const [uploadingResume, setUploadingResume] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "resumes");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Resume upload failed");
        return;
      }
      setForm((prev) => ({ ...prev, resumeUrl: data.url }));
    } catch {
      setError("Failed to upload resume PDF");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const skills = form.skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          departmentPreference: form.departmentPreference,
          skills,
          experience: form.experience,
          portfolioUrl: form.portfolioUrl || null,
          githubUrl: form.githubUrl || null,
          resumeUrl: form.resumeUrl || null,
          motivation: form.motivation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed");
        return;
      }
      setSubmittedId(data.application?.id || "SUBMITTED");
    } catch {
      setError("Network error while submitting your application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!recruitmentOpen) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center max-w-2xl mx-auto space-y-4 border border-amber-400/35">
        <ShieldAlert className="h-12 w-12 text-amber-300 mx-auto" />
        <h2 className="font-display text-2xl font-bold">
          Recruitment Currently Paused
        </h2>
        <p className="text-sm text-muted leading-relaxed">
          {recruitmentNotice ||
            "Our current cohort intake is closed. Follow our announcements or contact us for research collaborations."}
        </p>
      </div>
    );
  }

  if (submittedId) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center max-w-2xl mx-auto space-y-5 border border-emerald-500/40">
        <CheckCircle2 className="h-14 w-14 text-emerald-400 mx-auto" />
        <h2 className="font-display text-3xl font-bold gradient-text">
          Application Received
        </h2>
        <p className="text-sm text-muted leading-relaxed">
          Thank you for applying to Gradient Descendants. Your submission has
          been securely logged for review by our Co-Founders and Department
          Leads.
        </p>
        <p className="font-mono text-xs text-cyan-300">
          Reference ID: {submittedId}
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedId(null);
            setForm({
              name: "",
              email: "",
              phone: "",
              departmentPreference: "DEVELOPMENT",
              skillsInput: "",
              experience: "",
              portfolioUrl: "",
              githubUrl: "",
              resumeUrl: "",
              motivation: "",
            });
          }}
          className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold hover:bg-white/10"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6 space-y-4 border border-cyan-400/30">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Recruitment Open
          </div>
          <h2 className="font-display text-xl font-bold">
            Cohort Intake Guidelines
          </h2>
          <p className="text-xs text-muted leading-relaxed">
            {recruitmentNotice}
          </p>
          <ul className="space-y-2 text-xs text-slate-300 pt-2">
            <li>• Choose your primary target department</li>
            <li>• Share real projects, GitHub repos, or portfolio links</li>
            <li>• Upload your PDF resume (optional, max 8 MB)</li>
            <li>• Admins review, shortlist, and approve directly</li>
          </ul>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 glass-panel rounded-3xl p-6 sm:p-8 space-y-5"
      >
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              Full Name *
            </span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              Email Address *
            </span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@domain.com"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              Phone Number *
            </span>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 ..."
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              Department Preference *
            </span>
            <select
              value={form.departmentPreference}
              onChange={(e) =>
                setForm({ ...form, departmentPreference: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              {Object.entries(DEPARTMENT_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5 text-xs">
          <span className="font-mono uppercase tracking-wider text-muted">
            Skills (comma-separated) *
          </span>
          <input
            required
            value={form.skillsInput}
            onChange={(e) => setForm({ ...form, skillsInput: e.target.value })}
            placeholder="TypeScript, Next.js, PyTorch, Network Security, Figma..."
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              GitHub URL
            </span>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/username"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-wider text-muted">
              Portfolio / Website URL
            </span>
            <input
              type="url"
              value={form.portfolioUrl}
              onChange={(e) =>
                setForm({ ...form, portfolioUrl: e.target.value })
              }
              placeholder="https://yourportfolio.dev"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>
        </div>

        {/* Resume Upload */}
        <div className="space-y-1.5 text-xs">
          <span className="font-mono uppercase tracking-wider text-muted">
            Resume Upload (PDF)
          </span>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-dashed border-violet-500/40 bg-white/5 p-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-violet-600/25 border border-violet-500/40 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600/40">
              {uploadingResume ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileUp className="h-4 w-4" />
              )}
              {uploadingResume ? "Uploading..." : "Select Resume PDF"}
              <input
                type="file"
                accept=".pdf"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
            <span className="font-mono text-[11px] text-muted truncate max-w-xs">
              {form.resumeUrl
                ? `Uploaded: ${form.resumeUrl}`
                : "Optional — or paste a direct resume link below"}
            </span>
          </div>
          <input
            value={form.resumeUrl}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
            placeholder="Or paste Resume URL (https://...)"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs outline-none focus:border-violet-500"
          />
        </div>

        <label className="block space-y-1.5 text-xs">
          <span className="font-mono uppercase tracking-wider text-muted">
            Relevant Experience &amp; Projects *
          </span>
          <textarea
            required
            rows={3}
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            placeholder="Describe systems you have built, hackathons attended, or research work..."
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </label>

        <label className="block space-y-1.5 text-xs">
          <span className="font-mono uppercase tracking-wider text-muted">
            Motivation — Why Gradient Descendants? *
          </span>
          <textarea
            required
            rows={4}
            value={form.motivation}
            onChange={(e) => setForm({ ...form, motivation: e.target.value })}
            placeholder="What excites you about building with us?"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
          />
        </label>

        <button
          type="submit"
          disabled={submitting || uploadingResume}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 px-7 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.45)] hover:opacity-95 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Rocket className="h-4 w-4" />
          )}
          {submitting ? "Transmitting..." : "Submit Application"}
        </button>
      </form>
    </div>
  );
}
