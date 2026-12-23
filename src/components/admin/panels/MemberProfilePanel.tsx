"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  DigitalIdCard,
  type DigitalIdMember,
} from "@/components/team/DigitalIdCard";
import { DEPARTMENT_LABELS, parseCsvOrArray } from "@/lib/utils";

export function MemberProfilePanel({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [member, setMember] = useState<DigitalIdMember | null>(null);
  const [form, setForm] = useState({
    name: "",
    imageUrl: "",
    bio: "",
    skills: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    newPassword: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/member/me");
      const data = await res.json();
      if (res.ok && data.member) {
        const m = data.member as DigitalIdMember;
        setMember(m);
        setForm({
          name: m.name || "",
          imageUrl: m.imageUrl || "",
          bio: m.bio || "",
          skills: (m.skills || []).join(", "),
          githubUrl: m.githubUrl || "",
          linkedinUrl: m.linkedinUrl || "",
          portfolioUrl: m.portfolioUrl || "",
          newPassword: "",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/member/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          imageUrl: form.imageUrl || null,
          bio: form.bio || null,
          skills: parseCsvOrArray(form.skills),
          githubUrl: form.githubUrl || null,
          linkedinUrl: form.linkedinUrl || null,
          portfolioUrl: form.portfolioUrl || null,
          newPassword: form.newPassword || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to update profile");
        return;
      }
      setMember(data.member);
      setForm((prev) => ({ ...prev, newPassword: "" }));
      onNotify("Your profile & Digital ID Card updated!");
    } finally {
      setSaving(false);
    }
  };

  const autoSaveAvatar = async (url: string) => {
    if (!member) return;
    const res = await fetch("/api/member/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name || member.name,
        imageUrl: url || null,
        bio: form.bio || null,
        skills: parseCsvOrArray(form.skills),
        githubUrl: form.githubUrl || null,
        linkedinUrl: form.linkedinUrl || null,
        portfolioUrl: form.portfolioUrl || null,
      }),
    });
    const data = await res.json();
    if (res.ok && data.member) {
      setMember(data.member);
      onNotify("Profile photo updated on your Digital ID!");
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center font-mono text-xs text-muted">
        Loading your member profile &amp; Digital ID...
      </div>
    );
  }

  if (!member) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
        <ShieldCheck className="h-10 w-10 text-amber-300 mx-auto" />
        <h2 className="font-display text-xl font-bold">
          Profile Not Linked Yet
        </h2>
        <p className="text-xs text-muted max-w-md mx-auto">
          Your account is not linked to a Team Directory entry yet. Ask a
          Co-Founder or Admin to link your login to your Team Member profile in
          Admin Accounts.
        </p>
      </div>
    );
  }

  const livePreviewMember: DigitalIdMember = {
    ...member,
    name: form.name || member.name,
    imageUrl: form.imageUrl || null,
    bio: form.bio || null,
    skills: parseCsvOrArray(form.skills),
    githubUrl: form.githubUrl || null,
    linkedinUrl: form.linkedinUrl || null,
    portfolioUrl: form.portfolioUrl || null,
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold">
          My Profile &amp; QR Digital ID
        </h2>
        <p className="text-xs text-muted mt-1">
          Edit your personal profile picture, bio, skills, and links. Role &amp;
          Department ({DEPARTMENT_LABELS[member.department]} • {member.roleType})
          are managed by Co-Founders.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={submit}
          className="xl:col-span-6 glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/30 text-xs"
        >
          <ImageUploadField
            label="Profile Picture"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            onUploaded={autoSaveAvatar}
            folder="member-profile"
          />

          <label className="block space-y-1">
            <span className="font-mono uppercase text-muted">Full Name *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono uppercase text-muted">
              Skills (comma-separated)
            </span>
            <input
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="React, TypeScript, Python, Cybersecurity..."
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-mono uppercase text-muted">Biography</span>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell others what you focus on in Gradient Descendants..."
              className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-sm outline-none focus:border-violet-500"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-mono uppercase text-muted">GitHub URL</span>
              <input
                value={form.githubUrl}
                onChange={(e) =>
                  setForm({ ...form, githubUrl: e.target.value })
                }
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-violet-500"
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono uppercase text-muted">
                LinkedIn URL
              </span>
              <input
                value={form.linkedinUrl}
                onChange={(e) =>
                  setForm({ ...form, linkedinUrl: e.target.value })
                }
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-violet-500"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-mono uppercase text-muted">
              Portfolio URL
            </span>
            <input
              value={form.portfolioUrl}
              onChange={(e) =>
                setForm({ ...form, portfolioUrl: e.target.value })
              }
              placeholder="https://..."
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-violet-500"
            />
          </label>

          <label className="block space-y-1 pt-2 border-t border-white/10">
            <span className="font-mono uppercase text-muted">
              Change Password (Optional)
            </span>
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) =>
                setForm({ ...form, newPassword: e.target.value })
              }
              placeholder="Leave blank to keep current password"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none focus:border-violet-500"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 font-bold text-white shadow-lg disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Live QR Digital ID Preview */}
        <div className="xl:col-span-6 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
            Live Digital Credential Preview (Scannable QR)
          </p>
          <DigitalIdCard member={livePreviewMember} />
        </div>
      </div>
    </div>
  );
}
