"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, Send, ShieldCheck } from "lucide-react";

export function ContactClient({
  contactEmail,
  locationHub,
}: {
  contactEmail: string;
  locationHub: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    organization: "",
    category: "General",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send message");
        return;
      }
      setSent(true);
      setForm({
        name: "",
        email: "",
        subject: "",
        organization: "",
        category: "General",
        message: "",
      });
    } catch {
      setError("Network error while sending message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="space-y-5">
        <div className="glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Direct Channels</h2>
          <div className="space-y-3 text-sm text-muted">
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3.5 hover:border-cyan-400/50 transition-colors"
            >
              <Mail className="h-5 w-5 text-cyan-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase text-violet-300">
                  Command Email
                </p>
                <p className="text-xs text-white truncate">{contactEmail}</p>
              </div>
            </a>

            <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3.5">
              <MapPin className="h-5 w-5 text-violet-400 shrink-0" />
              <div>
                <p className="font-mono text-[10px] uppercase text-violet-300">
                  Presence Hub
                </p>
                <p className="text-xs text-white">{locationHub}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <p className="font-mono text-[10px] uppercase text-violet-300">
                  Co-Founders
                </p>
                <p className="text-xs text-white">
                  Harsh Trivedi &amp; Ayush Saxena
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 glass-panel rounded-3xl p-6 sm:p-8">
        {sent ? (
          <div className="py-12 text-center space-y-4">
            <CheckCircle2 className="h-14 w-14 text-emerald-400 mx-auto" />
            <h3 className="font-display text-2xl font-bold gradient-text">
              Transmission Logged
            </h3>
            <p className="text-sm text-muted max-w-md mx-auto">
              Your message has been securely persisted to our command inbox. Our
              team will respond via email.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold hover:bg-white/10"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs">
                <span className="font-mono uppercase tracking-wider text-muted">
                  Your Name *
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-mono uppercase tracking-wider text-muted">
                  Email *
                </span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@organization.com"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-mono uppercase tracking-wider text-muted">
                  Organization / Campus
                </span>
                <input
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="font-mono uppercase tracking-wider text-muted">
                  Inquiry Type
                </span>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  <option value="General">General Inquiry</option>
                  <option value="Collaboration">Project / R&amp;D Collaboration</option>
                  <option value="Hackathon">Hackathon / Event Invitation</option>
                  <option value="Sponsorship">Partnership / Sponsorship</option>
                  <option value="Security">Security Disclosure</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs">
              <span className="font-mono uppercase tracking-wider text-muted">
                Subject *
              </span>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="How can we collaborate?"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="font-mono uppercase tracking-wider text-muted">
                Message *
              </span>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share details, timelines, or technical context..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3 text-sm font-bold text-white shadow-lg disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
