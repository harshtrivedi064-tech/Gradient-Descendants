"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Plus, Save, Trash2, X } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  parseCsvOrArray,
} from "@/lib/utils";

/* ==================== OPERATIONS CRUD ==================== */
export function OperationsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [ops, setOps] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "UPCOMING",
    status: "PLANNED",
    description: "",
    coverImage: "",
    startDate: "",
    endDate: "",
    progress: 0,
    goals: "",
    documentation: "",
    results: "",
    location: "",
    featured: false,
  });

  const load = async () => {
    const res = await fetch("/api/operations");
    const data = await res.json();
    setOps(data.operations || []);
  };
  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      name: "",
      category: "UPCOMING",
      status: "PLANNED",
      description: "",
      coverImage: "",
      startDate: "",
      endDate: "",
      progress: 0,
      goals: "",
      documentation: "",
      results: "",
      location: "",
      featured: false,
    });
  };

  const edit = (op: Record<string, unknown>) => {
    setEditingId(String(op.id));
    setShowForm(true);
    setForm({
      name: String(op.name || ""),
      category: String(op.category || "UPCOMING"),
      status: String(op.status || "PLANNED"),
      description: String(op.description || ""),
      coverImage: String(op.coverImage || ""),
      startDate: op.startDate ? String(op.startDate).slice(0, 10) : "",
      endDate: op.endDate ? String(op.endDate).slice(0, 10) : "",
      progress: Number(op.progress || 0),
      goals: Array.isArray(op.goals) ? op.goals.join("\n") : "",
      documentation: String(op.documentation || ""),
      results: String(op.results || ""),
      location: String(op.location || ""),
      featured: Boolean(op.featured),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      progress: Number(form.progress),
      goals: form.goals
        .split("\n")
        .map((g) => g.trim())
        .filter(Boolean),
    };
    const res = await fetch(
      editingId ? `/api/operations/${editingId}` : "/api/operations",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "Operation updated" : "Operation created");
      reset();
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save operation");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/operations/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Operation deleted");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">
          Operations Management ({ops.length})
        </h2>
        <button
          type="button"
          onClick={() => {
            reset();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> New Operation
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/40 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editingId ? "Edit Operation" : "Create Operation"}
            </h3>
            <button type="button" onClick={reset}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Operation Name *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Location"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              {Object.entries(OPERATION_CATEGORY_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              {Object.entries(OPERATION_STATUS_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <label className="space-y-1">
              <span className="text-muted">Start Date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted">End Date</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span>Progress ({form.progress}%)</span>
            <input
              type="range"
              min={0}
              max={100}
              value={form.progress}
              onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })}
              className="w-full"
            />
          </label>

          <ImageUploadField
            label="Cover Image"
            value={form.coverImage}
            onChange={(url) => setForm({ ...form, coverImage: url })}
            folder="operations"
          />

          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Operation Description *"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={3}
            value={form.goals}
            onChange={(e) => setForm({ ...form, goals: e.target.value })}
            placeholder="Goals (one per line)"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={3}
            value={form.documentation}
            onChange={(e) => setForm({ ...form, documentation: e.target.value })}
            placeholder="Documentation"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={2}
            value={form.results}
            onChange={(e) => setForm({ ...form, results: e.target.value })}
            placeholder="Verified Results"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Operation
          </button>
        </form>
      )}

      <div className="space-y-3">
        {ops.map((op) => (
          <div
            key={String(op.id)}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-sm">{String(op.name)}</p>
              <p className="text-xs text-muted">
                {OPERATION_CATEGORY_LABELS[String(op.category)]} •{" "}
                {OPERATION_STATUS_LABELS[String(op.status)]} •{" "}
                {String(op.progress)}%
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => edit(op)}
                className="rounded-lg border border-white/15 bg-white/5 p-2"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(String(op.id))}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== HACKATHONS CRUD ==================== */
export function HackathonsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    eventName: "",
    organizer: "",
    startDate: "",
    location: "",
    teamMembersList: "",
    problemStatement: "",
    projectDeveloped: "",
    description: "",
    certificateUrl: "",
    results: "",
    verifiedWinner: false,
    featured: false,
  });

  const load = async () => {
    const res = await fetch("/api/hackathons");
    const data = await res.json();
    setItems(data.hackathons || []);
  };
  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      eventName: "",
      organizer: "",
      startDate: "",
      location: "",
      teamMembersList: "",
      problemStatement: "",
      projectDeveloped: "",
      description: "",
      certificateUrl: "",
      results: "",
      verifiedWinner: false,
      featured: false,
    });
  };

  const edit = (h: Record<string, unknown>) => {
    setEditingId(String(h.id));
    setShowForm(true);
    setForm({
      eventName: String(h.eventName || ""),
      organizer: String(h.organizer || ""),
      startDate: h.startDate ? String(h.startDate).slice(0, 10) : "",
      location: String(h.location || ""),
      teamMembersList: Array.isArray(h.teamMembersList)
        ? h.teamMembersList.join(", ")
        : "",
      problemStatement: String(h.problemStatement || ""),
      projectDeveloped: String(h.projectDeveloped || ""),
      description: String(h.description || ""),
      certificateUrl: String(h.certificateUrl || ""),
      results: String(h.results || ""),
      verifiedWinner: Boolean(h.verifiedWinner),
      featured: Boolean(h.featured),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      teamMembersList: parseCsvOrArray(form.teamMembersList),
    };
    const res = await fetch(
      editingId ? `/api/hackathons/${editingId}` : "/api/hackathons",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "Hackathon updated" : "Hackathon added");
      reset();
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save hackathon");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/hackathons/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Hackathon deleted");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">
          Hackathon Archive ({items.length})
        </h2>
        <button
          type="button"
          onClick={() => {
            reset();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Hackathon
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/40 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editingId ? "Edit Hackathon" : "New Hackathon Record"}
            </h3>
            <button type="button" onClick={reset}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={form.eventName}
              onChange={(e) => setForm({ ...form, eventName: e.target.value })}
              placeholder="Event Name *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.organizer}
              onChange={(e) => setForm({ ...form, organizer: e.target.value })}
              placeholder="Organizer"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Location"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.projectDeveloped}
              onChange={(e) =>
                setForm({ ...form, projectDeveloped: e.target.value })
              }
              placeholder="Project Developed"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.teamMembersList}
              onChange={(e) =>
                setForm({ ...form, teamMembersList: e.target.value })
              }
              placeholder="Team Members (comma separated)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <ImageUploadField
            label="Certificate URL / Upload"
            value={form.certificateUrl}
            onChange={(url) => setForm({ ...form, certificateUrl: url })}
            folder="certificates"
          />
          <textarea
            rows={2}
            value={form.problemStatement}
            onChange={(e) =>
              setForm({ ...form, problemStatement: e.target.value })
            }
            placeholder="Problem Statement"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <input
            value={form.results}
            onChange={(e) => setForm({ ...form, results: e.target.value })}
            placeholder="Results / Placement"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.verifiedWinner}
              onChange={(e) =>
                setForm({ ...form, verifiedWinner: e.target.checked })
              }
            />
            Verified Winner / Award (only enable if verified)
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Hackathon
          </button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((h) => (
          <div
            key={String(h.id)}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-sm">{String(h.eventName)}</p>
              <p className="text-xs text-muted">
                {String(h.organizer || "Organizer TBD")} •{" "}
                {h.verifiedWinner ? "Verified Award" : "Participation"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => edit(h)}
                className="rounded-lg border border-white/15 bg-white/5 p-2"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(String(h.id))}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== PROJECTS CRUD ==================== */
export function ProjectsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [projects, setProjects] = useState<Array<Record<string, unknown>>>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    tagline: "",
    overview: "",
    problemStatement: "",
    solution: "",
    techStack: "",
    features: "",
    coverImage: "",
    githubUrl: "",
    liveUrl: "",
    status: "IN_DEVELOPMENT",
    category: "Software",
    contributorsList: "",
    featured: true,
  });

  const load = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data.projects || []);
  };
  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setEditingId(null);
    setShowForm(false);
    setForm({
      title: "",
      tagline: "",
      overview: "",
      problemStatement: "",
      solution: "",
      techStack: "",
      features: "",
      coverImage: "",
      githubUrl: "",
      liveUrl: "",
      status: "IN_DEVELOPMENT",
      category: "Software",
      contributorsList: "",
      featured: true,
    });
  };

  const edit = (p: Record<string, unknown>) => {
    setEditingId(String(p.id));
    setShowForm(true);
    setForm({
      title: String(p.title || ""),
      tagline: String(p.tagline || ""),
      overview: String(p.overview || ""),
      problemStatement: String(p.problemStatement || ""),
      solution: String(p.solution || ""),
      techStack: Array.isArray(p.techStack) ? p.techStack.join(", ") : "",
      features: Array.isArray(p.features) ? p.features.join("\n") : "",
      coverImage: String(p.coverImage || ""),
      githubUrl: String(p.githubUrl || ""),
      liveUrl: String(p.liveUrl || ""),
      status: String(p.status || "IN_DEVELOPMENT"),
      category: String(p.category || "Software"),
      contributorsList: Array.isArray(p.contributorsList)
        ? p.contributorsList.join(", ")
        : "",
      featured: Boolean(p.featured),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      techStack: parseCsvOrArray(form.techStack),
      features: form.features
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      contributorsList: parseCsvOrArray(form.contributorsList),
    };
    const res = await fetch(
      editingId ? `/api/projects/${editingId}` : "/api/projects",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "Project updated" : "Project added");
      reset();
      load();
    } else {
      const err = await res.json();
      onNotify(err.error || "Failed to save project");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Project deleted");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">
          Project Showcase ({projects.length})
        </h2>
        <button
          type="button"
          onClick={() => {
            reset();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Project
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-4 border border-violet-500/40 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editingId ? "Edit Project" : "Create Project"}
            </h3>
            <button type="button" onClick={reset}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Project Title *"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Category"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="Short Tagline *"
              className="sm:col-span-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              {Object.entries(PROJECT_STATUS_LABELS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
            <input
              value={form.techStack}
              onChange={(e) => setForm({ ...form, techStack: e.target.value })}
              placeholder="Tech stack (comma-separated)"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="GitHub URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
            <input
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              placeholder="Live Deployment URL"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </div>
          <ImageUploadField
            label="Cover Image"
            value={form.coverImage}
            onChange={(url) => setForm({ ...form, coverImage: url })}
            folder="projects"
          />
          <textarea
            required
            rows={3}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            placeholder="Overview *"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={2}
            value={form.problemStatement}
            onChange={(e) =>
              setForm({ ...form, problemStatement: e.target.value })
            }
            placeholder="Problem Statement"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={2}
            value={form.solution}
            onChange={(e) => setForm({ ...form, solution: e.target.value })}
            placeholder="Our Solution"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <textarea
            rows={3}
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            placeholder="Features (one per line)"
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
          <input
            value={form.contributorsList}
            onChange={(e) =>
              setForm({ ...form, contributorsList: e.target.value })
            }
            placeholder="Contributors (comma-separated)"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" /> Save Project
          </button>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={String(p.id)}
            className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-semibold text-sm">{String(p.title)}</p>
              <p className="text-xs text-muted">
                {String(p.category)} •{" "}
                {PROJECT_STATUS_LABELS[String(p.status)]}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => edit(p)}
                className="rounded-lg border border-white/15 bg-white/5 p-2"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(String(p.id))}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
