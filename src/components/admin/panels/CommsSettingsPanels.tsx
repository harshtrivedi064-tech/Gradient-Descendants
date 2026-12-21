"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import {
  APPLICATION_STATUS_LABELS,
  DEPARTMENT_LABELS,
  formatDate,
} from "@/lib/utils";

/* ==================== APPLICATIONS REVIEW ==================== */
export function ApplicationsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [apps, setApps] = useState<Array<Record<string, unknown>>>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const load = async () => {
    const res = await fetch("/api/applications");
    const data = await res.json();
    setApps(data.applications || []);
  };
  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string, adminNotes?: string) => {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNotes }),
    });
    if (res.ok) {
      onNotify(`Application updated to ${status}`);
      load();
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Application deleted");
      load();
    }
  };

  const visible = apps.filter(
    (a) => statusFilter === "ALL" || a.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">
          Recruitment Applications ({apps.length})
        </h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 text-xs font-mono"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(APPLICATION_STATUS_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted">
          No applications in this category yet.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((app) => (
            <div
              key={String(app.id)}
              className="glass-card rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {String(app.name)}
                  </h3>
                  <p className="text-xs text-cyan-300">
                    {String(app.email)} • {String(app.phone)} •{" "}
                    {DEPARTMENT_LABELS[String(app.departmentPreference)]}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={String(app.status)}
                    onChange={(e) =>
                      updateStatus(String(app.id), e.target.value)
                    }
                    className="rounded-lg border border-violet-500/40 bg-obsidian px-2.5 py-1.5 text-xs font-mono"
                  >
                    {Object.entries(APPLICATION_STATUS_LABELS).map(([k, l]) => (
                      <option key={k} value={k}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(String(app.id))}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-muted space-y-1">
                <p>
                  <strong className="text-white">Skills:</strong>{" "}
                  {Array.isArray(app.skills) ? app.skills.join(", ") : ""}
                </p>
                <p>
                  <strong className="text-white">Experience:</strong>{" "}
                  {String(app.experience)}
                </p>
                <p>
                  <strong className="text-white">Motivation:</strong>{" "}
                  {String(app.motivation)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-mono pt-2 border-t border-white/10">
                {Boolean(app.githubUrl) && (
                  <a
                    href={String(app.githubUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-300 hover:underline inline-flex items-center gap-1"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {Boolean(app.portfolioUrl) && (
                  <a
                    href={String(app.portfolioUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-violet-300 hover:underline inline-flex items-center gap-1"
                  >
                    Portfolio <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {Boolean(app.resumeUrl) && (
                  <a
                    href={String(app.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-300 hover:underline inline-flex items-center gap-1"
                  >
                    Resume PDF <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <span className="text-muted ml-auto">
                  Applied {formatDate(String(app.createdAt))}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== CONTACT MESSAGES ==================== */
export function MessagesAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [messages, setMessages] = useState<Array<Record<string, unknown>>>([]);

  const load = async () => {
    const res = await fetch("/api/contact");
    const data = await res.json();
    setMessages(data.messages || []);
  };
  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onNotify("Message status updated");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">
        Contact Messages ({messages.length})
      </h2>
      {messages.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted">
          Inbox is empty.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={String(m.id)} className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-sm">{String(m.subject)}</h3>
                  <p className="text-xs text-cyan-300">
                    {String(m.name)} ({String(m.email)}) • {String(m.category)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={String(m.status)}
                    onChange={(e) => updateStatus(String(m.id), e.target.value)}
                    className="rounded-lg border border-white/15 bg-obsidian px-2.5 py-1 text-xs font-mono"
                  >
                    <option value="UNREAD">UNREAD</option>
                    <option value="READ">READ</option>
                    <option value="REPLIED">REPLIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/contact/${m.id}`, { method: "DELETE" });
                      onNotify("Message deleted");
                      load();
                    }}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                {String(m.message)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== WEBSITE SETTINGS ==================== */
export function SettingsAdminPanel({ onNotify }: { onNotify: (msg: string) => void }) {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      onNotify("Website settings saved");
    } else {
      onNotify("Failed to save settings");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Website Settings</h2>
      <form onSubmit={save} className="glass-panel rounded-2xl p-6 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="font-mono uppercase text-muted">Hero Tagline</span>
            <input
              value={settings.heroTagline || ""}
              onChange={(e) =>
                setSettings({ ...settings, heroTagline: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </label>
          <label className="space-y-1">
            <span className="font-mono uppercase text-muted">Command Status</span>
            <input
              value={settings.commandStatus || ""}
              onChange={(e) =>
                setSettings({ ...settings, commandStatus: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </label>
          <label className="space-y-1">
            <span className="font-mono uppercase text-muted">Recruitment Portal</span>
            <select
              value={settings.recruitmentOpen || "true"}
              onChange={(e) =>
                setSettings({ ...settings, recruitmentOpen: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-obsidian px-3 py-2 outline-none"
            >
              <option value="true">Open — Accepting Applications</option>
              <option value="false">Closed — Paused</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-mono uppercase text-muted">Contact Email</span>
            <input
              value={settings.contactEmail || ""}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-mono uppercase text-muted">Location Hub</span>
            <input
              value={settings.locationHub || ""}
              onChange={(e) =>
                setSettings({ ...settings, locationHub: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-mono uppercase text-muted">
            Recruitment Notice
          </span>
          <textarea
            rows={3}
            value={settings.recruitmentNotice || ""}
            onChange={(e) =>
              setSettings({ ...settings, recruitmentNotice: e.target.value })
            }
            className="w-full rounded-xl border border-white/15 bg-white/5 p-3 outline-none"
          />
        </label>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 font-bold text-white"
        >
          <Save className="h-3.5 w-3.5" /> Save Global Settings
        </button>
      </form>
    </div>
  );
}
