"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Github, Search } from "lucide-react";
import { TiltCard } from "@/components/effects/TiltCard";
import { PROJECT_STATUS_LABELS } from "@/lib/utils";

export interface ProjectDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  overview: string;
  techStack: string[];
  coverImage: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  status: string;
  category: string;
  contributorsList: string[];
  featured: boolean;
}

export function ProjectsClient({
  projects,
}: {
  projects: ProjectDTO[];
}) {
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.techStack.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [projects, category, search]);

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition-all ${
                category === cat
                  ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                  : "border border-white/10 bg-white/5 text-muted hover:text-white"
              }`}
            >
              {cat === "ALL" ? "All Categories" : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title or stack..."
            className="w-full rounded-xl border border-white/10 bg-white/5 pl-9 pr-3 py-2 text-xs outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p, idx) => (
          <motion.article
            key={p.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <TiltCard className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between h-full">
            <div>
              {p.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.coverImage}
                  alt={p.title}
                  className="h-44 w-full object-cover border-b border-white/10"
                />
              )}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                    {p.category}
                  </span>
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 font-mono text-[10px] text-violet-200">
                    {PROJECT_STATUS_LABELS[p.status] || p.status}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl font-bold gradient-text">
                    {p.title}
                  </h2>
                  <p className="text-sm text-muted mt-1.5 leading-relaxed">
                    {p.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {p.techStack.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {p.githubUrl && (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:border-violet-400"
                    aria-label={`${p.title} GitHub`}
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                )}
                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/15 bg-white/5 p-1.5 hover:border-cyan-400"
                    aria-label={`${p.title} Live URL`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <Link
                href={`/projects/${p.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white"
              >
                Inspect Architecture <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            </TiltCard>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
