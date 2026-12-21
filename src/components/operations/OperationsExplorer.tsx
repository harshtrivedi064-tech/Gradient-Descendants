"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Radar,
  Target,
  Users,
} from "lucide-react";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import {
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  formatDate,
} from "@/lib/utils";

export interface OperationDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: string;
  description: string;
  coverImage: string | null;
  startDate: string | null;
  endDate: string | null;
  progress: number;
  goals: string[];
  documentation: string | null;
  results: string | null;
  location: string | null;
  featured: boolean;
  assignments: Array<{
    roleInOperation: string;
    teamMember: {
      id: string;
      name: string;
      designation: string;
    };
  }>;
}

const CATEGORIES = [
  "ALL",
  "UPCOMING",
  "ACTIVE",
  "COMPLETED",
  "RESEARCH",
  "HACKATHON",
  "INTERNAL",
];

export function OperationsExplorer({
  initialOperations,
  defaultCategory = "ALL",
  hideCategoryFilter = false,
}: {
  initialOperations: OperationDTO[];
  defaultCategory?: string;
  hideCategoryFilter?: boolean;
}) {
  const [category, setCategory] = useState(defaultCategory);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = useMemo(() => {
    return initialOperations.filter((op) => {
      if (category !== "ALL" && op.category !== category) return false;
      if (statusFilter !== "ALL" && op.status !== statusFilter) return false;
      return true;
    });
  }, [initialOperations, category, statusFilter]);

  const countsByStatus = useMemo(() => {
    return {
      total: initialOperations.length,
      inProgress: initialOperations.filter((o) => o.status === "IN_PROGRESS")
        .length,
      planned: initialOperations.filter((o) => o.status === "PLANNED").length,
      completed: initialOperations.filter((o) => o.status === "COMPLETED")
        .length,
    };
  }, [initialOperations]);

  return (
    <div className="space-y-8">
      {/* Live Operation Status Monitor Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Total Logged Ops
            </p>
            <p className="font-display text-2xl font-bold mt-1">
              {countsByStatus.total}
            </p>
          </div>
          <Radar className="h-6 w-6 text-violet-400" />
        </div>
        <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              In Progress
            </p>
            <p className="font-display text-2xl font-bold text-cyan-300 mt-1">
              {countsByStatus.inProgress}
            </p>
          </div>
          <Activity className="h-6 w-6 text-cyan-400" />
        </div>
        <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Planned / Upcoming
            </p>
            <p className="font-display text-2xl font-bold text-violet-300 mt-1">
              {countsByStatus.planned}
            </p>
          </div>
          <Target className="h-6 w-6 text-violet-400" />
        </div>
        <div className="glass-panel rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Completed
            </p>
            <p className="font-display text-2xl font-bold text-emerald-300 mt-1">
              {countsByStatus.completed}
            </p>
          </div>
          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
        </div>
      </div>

      {/* Category & Status Filters */}
      {!hideCategoryFilter && (
        <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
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
                {cat === "ALL" ? "All Operations" : OPERATION_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-obsidian px-3.5 py-2 text-xs font-mono outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PLANNED">Planned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      )}

      {/* Operations Cards */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
          <h3 className="font-display text-xl font-bold">
            No operations match this filter
          </h3>
          <p className="text-sm text-muted">
            Switch categories or create new operations from the Admin Dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((op, idx) => (
            <motion.article
              key={op.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-violet-200">
                    {OPERATION_CATEGORY_LABELS[op.category] || op.category}
                  </span>
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    {OPERATION_STATUS_LABELS[op.status] || op.status}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold">{op.name}</h3>
                <p className="text-sm text-muted leading-relaxed">
                  {op.description}
                </p>

                {op.category === "UPCOMING" && op.startDate && (
                  <div className="rounded-2xl border border-cyan-500/25 bg-cyan-950/20 p-4 space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                      Operation Launch Countdown
                    </span>
                    <CountdownTimer targetDate={op.startDate} compact />
                  </div>
                )}

                {op.goals.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                      Key Objectives
                    </p>
                    <ul className="space-y-1 text-xs text-muted">
                      {op.goals.slice(0, 3).map((goal, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-muted">Execution Progress</span>
                    <span className="text-cyan-300">{op.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-cyan-400"
                      style={{ width: `${op.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-violet-400" />
                      {formatDate(op.startDate)}
                    </span>
                    {op.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                        {op.location}
                      </span>
                    )}
                    {op.assignments.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-violet-400" />
                        {op.assignments.length} Assigned
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/operations/${op.slug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-white"
                  >
                    Mission Dossier <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
