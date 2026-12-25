"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Mail, Terminal } from "lucide-react";

export function Footer({
  contactEmail = "contact@gradientdescendants.org",
}: {
  contactEmail?: string;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Subscription failed");
        return;
      }
      setStatus("done");
      setFeedback("Subscribed to Gradient Descendants dispatches.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error while subscribing.");
    }
  };

  return (
    <footer className="relative border-t border-violet-500/20 bg-abyss/80 backdrop-blur-xl mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-600/20">
                <Cpu className="h-4 w-4 text-violet-300" />
              </div>
              <span className="font-display text-base font-extrabold tracking-wider gradient-text">
                GRADIENT DESCENDANTS
              </span>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              &ldquo;We Don&apos;t Follow the Future. We Engineer It.&rdquo;
            </p>
            <p className="text-xs text-muted">
              Technology &amp; innovation collective focused on Software
              Engineering, AI, Cybersecurity, Research, and Hackathons.
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300"
            >
              <Mail className="h-3.5 w-3.5" />
              {contactEmail}
            </a>
          </div>

          {/* Organization Links */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 mb-4">
              Organization
            </h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/founders" className="hover:text-white transition-colors">
                  Our Founders
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-white transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="hover:text-white transition-colors">
                  Achievements
                </Link>
              </li>
              <li>
                <Link href="/join" className="hover:text-white transition-colors">
                  Join Our Team
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Operations & Labs */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300 mb-4">
              Operations &amp; Builds
            </h3>
            <ul className="space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/operations" className="hover:text-white transition-colors">
                  Operations Control Center
                </Link>
              </li>
              <li>
                <Link
                  href="/operations/upcoming"
                  className="hover:text-white transition-colors"
                >
                  Upcoming Operations
                </Link>
              </li>
              <li>
                <Link
                  href="/operations/past"
                  className="hover:text-white transition-colors"
                >
                  Past Operations
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition-colors">
                  Events &amp; Schedule
                </Link>
              </li>
              <li>
                <Link href="/hackathons" className="hover:text-white transition-colors">
                  Hackathon Archive
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  Media Gallery
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  Project Showcase
                </Link>
              </li>
              <li>
                <Link
                  href="/innovation-lab"
                  className="hover:text-white transition-colors"
                >
                  Innovation Lab
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog &amp; Announcements
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5 text-cyan-400" />
              Transmission Dispatch
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Receive verified operation updates, hackathon logs, and open cohort
              announcements.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="flex rounded-xl border border-violet-500/30 bg-white/5 p-1 focus-within:border-cyan-400/60">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@domain.com"
                  className="w-full bg-transparent px-3 py-1.5 text-xs outline-none placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  {status === "loading" ? "..." : <ArrowRight className="h-3.5 w-3.5" />}
                </button>
              </div>
              {feedback && (
                <p
                  className={`flex items-center gap-1.5 text-xs ${
                    status === "done" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {status === "done" && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {feedback}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} Gradient Descendants. Co-Founded by Harsh
            Trivedi &amp; Ayush Saxena.
          </p>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
            <Link href="/admin" className="hover:text-white">
              Command Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
