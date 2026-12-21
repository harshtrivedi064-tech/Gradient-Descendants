"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Calendar,
  ExternalLink,
  Github,
  Linkedin,
  QrCode,
  Search,
  Users,
  X,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { DEPARTMENT_LABELS, formatDate } from "@/lib/utils";
import Link from "next/link";

interface Member {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  designation: string;
  department: string;
  roleType: string;
  skills: string[];
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  joiningDate: string;
  badgeCode: string | null;
  featured: boolean;
}

const DEPARTMENTS = [
  "ALL",
  "DEVELOPMENT",
  "AI_ML",
  "CYBERSECURITY",
  "RESEARCH_INNOVATION",
  "DESIGN",
  "OPERATIONS_MANAGEMENT",
];

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedIdCard, setSelectedIdCard] = useState<Member | null>(null);

  useEffect(() => {
    const fetchMembers = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/team");
        const data = await res.json();
        setMembers(data.members || []);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, []);

  const roleOptions = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    members.forEach((m) => {
      if (m.roleType) set.add(m.roleType);
    });
    return Array.from(set);
  }, [members]);

  const filtered = useMemo(() => {
    return members.filter((m) => {
      if (department !== "ALL" && m.department !== department) return false;
      if (roleFilter !== "ALL" && m.roleType !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          m.name.toLowerCase().includes(q) ||
          m.designation.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [members, department, roleFilter, search]);

  return (
    <PageShell
      badge="Directory & Digital IDs"
      title="Our Team"
      subtitle="Explore the builders, researchers, designers, and operators driving Gradient Descendants. Click any member to inspect their Digital Team Identity Card."
      actions={
        <Link
          href="/join"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Users className="h-4 w-4" />
          Apply to Join
        </Link>
      }
    >
      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, designation, or skill..."
              className="w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-obsidian px-4 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role === "ALL" ? "All Roles" : role}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartment(dept)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition-all ${
                department === dept
                  ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-[0_0_16px_rgba(139,92,246,0.4)]"
                  : "border border-white/10 bg-white/5 text-muted hover:text-white"
              }`}
            >
              {dept === "ALL" ? "All Departments" : DEPARTMENT_LABELS[dept]}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="glass-card rounded-2xl h-64 animate-pulse bg-white/5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-3">
          <p className="font-display text-xl font-bold">
            No matching team members found
          </p>
          <p className="text-sm text-muted">
            Adjust your filters or add members from the Admin Dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((member, idx) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setSelectedIdCard(member)}
              className="glass-card rounded-2xl p-6 cursor-pointer flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-14 rounded-xl overflow-hidden border border-violet-500/40 bg-violet-500/15 flex items-center justify-center shrink-0">
                      {member.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-display text-lg font-bold gradient-text">
                          {member.name
                            .split(" ")
                            .map((p) => p[0])
                            .join("")}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold">
                        {member.name}
                      </h3>
                      <p className="text-xs text-cyan-300">
                        {member.designation}
                      </p>
                    </div>
                  </div>
                  {member.badgeCode && (
                    <span className="font-mono text-[10px] rounded border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-violet-300">
                      {member.badgeCode}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
                    {DEPARTMENT_LABELS[member.department] || member.department}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                    {member.roleType}
                  </span>
                </div>

                {member.bio && (
                  <p className="text-xs text-muted line-clamp-3 leading-relaxed">
                    {member.bio}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {member.skills.slice(0, 5).map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-white/5 border border-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-muted">
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <Calendar className="h-3 w-3 text-violet-400" />
                  Joined {formatDate(member.joiningDate)}
                </span>
                <span className="inline-flex items-center gap-1 text-cyan-300 font-mono text-[11px]">
                  <QrCode className="h-3.5 w-3.5" />
                  View ID Card
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Digital Team Identity Card Modal */}
      <AnimatePresence>
        {selectedIdCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIdCard(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-violet-500/50 bg-gradient-to-br from-[#0b0f26] via-[#090d1f] to-[#0f172a] p-6 sm:p-7 shadow-[0_0_60px_rgba(139,92,246,0.45)] text-white"
            >
              <button
                type="button"
                onClick={() => setSelectedIdCard(null)}
                className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-400">
                    GRADIENT DESCENDANTS • DIGITAL ID
                  </span>
                  <p className="font-mono text-xs text-violet-300 mt-0.5">
                    ID: {selectedIdCard.badgeCode || "GD-MEMBER"}
                  </p>
                </div>
                <BadgeCheck className="h-6 w-6 text-cyan-400" />
              </div>

              <div className="flex items-center gap-4 mb-5">
                <div className="h-20 w-20 rounded-2xl overflow-hidden border-2 border-cyan-400/50 bg-violet-500/20 flex items-center justify-center shrink-0">
                  {selectedIdCard.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedIdCard.imageUrl}
                      alt={selectedIdCard.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-2xl font-bold">
                      {selectedIdCard.name
                        .split(" ")
                        .map((p) => p[0])
                        .join("")}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold">
                    {selectedIdCard.name}
                  </h3>
                  <p className="text-sm text-cyan-300">
                    {selectedIdCard.designation}
                  </p>
                  <p className="font-mono text-[11px] text-slate-400 mt-1">
                    {DEPARTMENT_LABELS[selectedIdCard.department]} •{" "}
                    {selectedIdCard.roleType}
                  </p>
                </div>
              </div>

              {selectedIdCard.bio && (
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {selectedIdCard.bio}
                </p>
              )}

              <div className="flex flex-wrap gap-1.5 mb-5">
                {selectedIdCard.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] text-violet-200"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <div className="flex items-center gap-2.5">
                  {selectedIdCard.githubUrl && (
                    <a
                      href={selectedIdCard.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-violet-400"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                  )}
                  {selectedIdCard.linkedinUrl && (
                    <a
                      href={selectedIdCard.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-cyan-400"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                  {selectedIdCard.portfolioUrl && (
                    <a
                      href={selectedIdCard.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-cyan-400"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  Active since {formatDate(selectedIdCard.joiningDate)}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
