"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Expand, Image as ImageIcon, Layers, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

export interface GalleryItemDTO {
  id: string;
  title: string;
  caption: string | null;
  imageUrl: string;
  category: string;
  tags: string[];
  takenAt: string | null;
  featured: boolean;
  operation: { name: string; slug: string } | null;
  hackathon: { eventName: string; slug: string } | null;
}

export function GalleryClient({ items }: { items: GalleryItemDTO[] }) {
  const [category, setCategory] = useState("ALL");
  const [active, setActive] = useState<GalleryItemDTO | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [items]);

  const filtered = useMemo(() => {
    if (category === "ALL") return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-2 text-xs font-mono transition-all min-h-[36px] ${
                category === cat
                  ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.35)]"
                  : "border border-white/10 bg-white/5 text-muted hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-cyan-300 px-2">
          {filtered.length} {filtered.length === 1 ? "Asset" : "Assets"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 sm:p-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/35 bg-violet-500/15 text-cyan-300">
            <ImageIcon className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">
            Media Archive Awaiting Uploads
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
            Operation snapshots, hackathon stage photos, and team build media
            uploaded via the Admin Gallery Console appear here automatically.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/operations"
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold hover:bg-white/10 transition-colors"
            >
              Explore Operations
            </Link>
            <Link
              href="/admin?tab=gallery"
              className="rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Upload in Admin Console
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActive(item)}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="group glass-card rounded-3xl overflow-hidden text-left flex flex-col justify-between"
            >
              <div className="relative h-56 w-full overflow-hidden bg-obsidian">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent" />
                <span className="absolute top-3 left-3 rounded-full border border-cyan-400/35 bg-void/75 backdrop-blur-md px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                  {item.category}
                </span>
                <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-void/70 text-slate-200 opacity-80 group-hover:opacity-100 transition-opacity">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="p-5 space-y-2.5 w-full">
                <h3 className="font-display text-lg font-bold group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                    {item.caption}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-slate-400">
                  {item.takenAt ? (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-violet-400" />
                      {formatDate(item.takenAt)}
                    </span>
                  ) : (
                    <span>Archive Record</span>
                  )}
                  {(item.operation || item.hackathon) && (
                    <span className="inline-flex items-center gap-1 text-cyan-300 truncate max-w-[180px]">
                      <Layers className="h-3 w-3 shrink-0" />
                      {item.operation?.name || item.hackathon?.eventName}
                    </span>
                  )}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel max-w-3xl w-full rounded-3xl overflow-hidden border border-violet-500/40"
            >
              <div className="relative bg-void max-h-[65vh] flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.imageUrl}
                  alt={active.title}
                  className="max-h-[65vh] w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Close media lightbox"
                  className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-void/80 text-white hover:bg-violet-600/40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-5 sm:p-6 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold">{active.title}</h3>
                  <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-0.5 font-mono text-[10px] uppercase text-cyan-300">
                    {active.category}
                  </span>
                </div>
                {active.caption && (
                  <p className="text-sm text-muted leading-relaxed">{active.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
