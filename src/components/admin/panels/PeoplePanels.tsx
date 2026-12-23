"use client";

import React, { useEffect, useState } from "react";
import { Edit2, KeyRound, Plus, Save, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { DEPARTMENT_LABELS, parseCsvOrArray } from "@/lib/utils";

interface Founder {
  id: string;
  name: string;
  roleTitle: string;
  displayOrder: number;
  photoUrl: string | null;
  bio: string;
  skills: string[];
  technicalInterests: string[];
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  websiteUrl: string | null;
  email: string | null;
  projectsSummary: string | null;
  contributionsSummary: string | null;
  isPlaceholderBio: boolean;
}

interface TeamMember {
  id: string;
  name: string;
  email: string | null;
  imageUrl: string | null;
  designation: string;
  department: string;
  roleType: string;
  skills: string[];
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  badgeCode: string | null;
  featured: boolean;
  active: boolean;
}

export function FoundersAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [founders, setFounders] = useState<Founder[]>([]);
  const [editing, setEditing] = useState<Founder | null>(null);
  const [skillsText, setSkillsText] = useState("");
  const [interestsText, setInterestsText] = useState("");

  const load = async () => {
    const res = await fetch("/api/founders");
    const data = await res.json();
    setFounders(data.founders || []);
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (f: Founder) => {
    setEditing({ ...f });
    setSkillsText(f.skills.join(", "));
    setInterestsText(f.technicalInterests.join(", "));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`/api/founders/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editing.name,
        roleTitle: editing.roleTitle,
        displayOrder: editing.displayOrder,
        photoUrl: editing.photoUrl || null,
        bio: editing.bio,
        skills: parseCsvOrArray(skillsText),
        technicalInterests: parseCsvOrArray(interestsText),
        githubUrl: editing.githubUrl || null,
        linkedinUrl: editing.linkedinUrl || null,
        twitterUrl: editing.twitterUrl || null,
        websiteUrl: editing.websiteUrl || null,
        email: editing.email || null,
        projectsSummary: editing.projectsSummary || null,
        contributionsSummary: editing.contributionsSummary || null,
        isPlaceholderBio: editing.isPlaceholderBio,
      }),
    });
    if (res.ok) {
      onNotify("Founder profile updated");
      setEditing(null);
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Update failed");
    }
  };

  const autoSavePhoto = async (url: string) => {
    if (!editing) return;
    const res = await fetch(`/api/founders/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoUrl: url || null }),
    });
    if (res.ok) {
      onNotify("Founder photo uploaded & saved!");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Founder Profiles</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {founders.map((f) => (
          <div key={f.id} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl overflow-hidden border border-violet-500/40 bg-violet-500/15 flex items-center justify-center shrink-0">
                  {f.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={f.photoUrl}
                      alt={f.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-sm font-bold gradient-text">
                      {f.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{f.name}</h3>
                  <p className="text-xs text-cyan-300">{f.roleTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => startEdit(f)}
                className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs text-violet-200 hover:bg-violet-500/30"
              >
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </button>
            </div>
            <p className="text-xs text-muted line-clamp-3">{f.bio}</p>
          </div>
        ))}
      </div>

      {editing && (
        <form onSubmit={save} className="glass-panel rounded-2xl p-6 space-y-4 border border-cyan-400/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              Editing {editing.name}
            </h3>
            <button type="button" onClick={() => setEditing(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Name"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              value={editing.roleTitle}
              onChange={(e) => setEditing({ ...editing, roleTitle: e.target.value })}
              placeholder="Role Title"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={editing.email || ""}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              placeholder="Email"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={editing.githubUrl || ""}
              onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
              placeholder="GitHub URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={editing.linkedinUrl || ""}
              onChange={(e) => setEditing({ ...editing, linkedinUrl: e.target.value })}
              placeholder="LinkedIn URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={editing.websiteUrl || ""}
              onChange={(e) => setEditing({ ...editing, websiteUrl: e.target.value })}
              placeholder="Portfolio / Website URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>

          <ImageUploadField
            label="Founder Photograph"
            value={editing.photoUrl || ""}
            onChange={(url) => setEditing({ ...editing, photoUrl: url })}
            onUploaded={autoSavePhoto}
            folder="founders"
          />

          <textarea
            rows={4}
            value={editing.bio}
            onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
            placeholder="Biography"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Skills (comma separated)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={interestsText}
              onChange={(e) => setInterestsText(e.target.value)}
              placeholder="Technical interests (comma separated)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>

          <textarea
            rows={2}
            value={editing.projectsSummary || ""}
            onChange={(e) => setEditing({ ...editing, projectsSummary: e.target.value })}
            placeholder="Projects summary"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs outline-none"
          />

          <textarea
            rows={2}
            value={editing.contributionsSummary || ""}
            onChange={(e) => setEditing({ ...editing, contributionsSummary: e.target.value })}
            placeholder="Contributions summary"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs outline-none"
          />

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={editing.isPlaceholderBio}
              onChange={(e) =>
                setEditing({ ...editing, isPlaceholderBio: e.target.checked })
              }
            />
            Mark as placeholder bio (uncheck once verified biography is finalized)
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Founder Profile
          </button>
        </form>
      )}
    </div>
  );
}

export function TeamAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loginTarget, setLoginTarget] = useState<TeamMember | null>(null);
  const [loginCreds, setLoginCreds] = useState({ email: "", password: "" });
  const [form, setForm] = useState({
    name: "",
    email: "",
    imageUrl: "",
    designation: "",
    department: "DEVELOPMENT",
    roleType: "Core Member",
    skills: "",
    bio: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    featured: false,
    active: true,
  });

  const load = async () => {
    const res = await fetch("/api/team?all=true");
    const data = await res.json();
    setMembers(data.members || []);
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      name: "",
      email: "",
      imageUrl: "",
      designation: "",
      department: "DEVELOPMENT",
      roleType: "Core Member",
      skills: "",
      bio: "",
      githubUrl: "",
      linkedinUrl: "",
      portfolioUrl: "",
      featured: false,
      active: true,
    });
  };

  const startEdit = (m: TeamMember) => {
    setEditingId(m.id);
    setShowForm(true);
    setForm({
      name: m.name,
      email: m.email || "",
      imageUrl: m.imageUrl || "",
      designation: m.designation,
      department: m.department,
      roleType: m.roleType,
      skills: m.skills.join(", "),
      bio: m.bio || "",
      githubUrl: m.githubUrl || "",
      linkedinUrl: m.linkedinUrl || "",
      portfolioUrl: m.portfolioUrl || "",
      featured: m.featured,
      active: m.active,
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      skills: parseCsvOrArray(form.skills),
    };
    const url = editingId ? `/api/team/${editingId}` : "/api/team";
    const method = editingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      onNotify(editingId ? "Team member updated" : "Team member added");
      resetForm();
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save member");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/team/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Member removed");
      load();
    }
  };

  const issueMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginTarget) return;
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: loginTarget.name,
        email: loginCreds.email,
        password: loginCreds.password,
        role: "MEMBER",
        teamMemberId: loginTarget.id,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onNotify(`Member portal login created for ${data.user.email}`);
      setLoginTarget(null);
      setLoginCreds({ email: "", password: "" });
    } else {
      onNotify(data.error || "Failed to create member login");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Team Directory ({members.length})</h2>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Member
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editingId ? "Edit Team Member" : "New Team Member"}
            </h3>
            <button type="button" onClick={resetForm}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="Designation *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              {Object.entries(DEPARTMENT_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <input
              value={form.roleType}
              onChange={(e) => setForm({ ...form, roleType: e.target.value })}
              placeholder="Role (e.g. Core Member, Lead)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Skills (comma-separated)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="GitHub URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="LinkedIn URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <ImageUploadField
            label="Profile Image"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
            folder="team"
          />
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Member Biography"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs outline-none"
          />
          <div className="flex items-center gap-6 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active Member
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Member
          </button>
        </form>
      )}

      <div className="space-y-3">
        {members.map((m) => (
          <div
            key={m.id}
            className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-sm">
                {m.name}{" "}
                <span className="font-mono text-[10px] text-cyan-300 ml-1">
                  {m.badgeCode}
                </span>
              </p>
              <p className="text-xs text-muted">
                {m.designation} • {DEPARTMENT_LABELS[m.department]} • {m.roleType}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLoginTarget(m);
                  setLoginCreds({ email: m.email || "", password: "" });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-1.5 text-[11px] font-mono text-cyan-200 hover:bg-cyan-400/20"
                title="Create Member Portal Login"
              >
                <KeyRound className="h-3 w-3" /> Login
              </button>
              <button
                type="button"
                onClick={() => startEdit(m)}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:border-violet-400"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(m.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {loginTarget && (
        <form
          onSubmit={issueMemberLogin}
          className="glass-panel rounded-2xl p-5 space-y-3 border border-cyan-400/40 text-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">
              Issue Member Portal Login for {loginTarget.name}
            </h3>
            <button type="button" onClick={() => setLoginTarget(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-muted">
            Creates a restricted <strong>MEMBER</strong> account that can only edit {loginTarget.name}&apos;s profile picture, bio, skills &amp; QR Digital ID.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              type="email"
              value={loginCreds.email}
              onChange={(e) =>
                setLoginCreds({ ...loginCreds, email: e.target.value })
              }
              placeholder="Member Login Email *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              type="password"
              minLength={6}
              value={loginCreds.password}
              onChange={(e) =>
                setLoginCreds({ ...loginCreds, password: e.target.value })
              }
              placeholder="Initial Password (min 6 chars) *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
          >
            <KeyRound className="h-3.5 w-3.5" /> Create Member Login
          </button>
        </form>
      )}
    </div>
  );
}
