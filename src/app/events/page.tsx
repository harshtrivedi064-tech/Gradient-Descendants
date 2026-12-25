import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Flag,
  MapPin,
  Radar,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import {
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  formatDate,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const [operations, hackathons] = await Promise.all([
    prisma.operation
      .findMany({
        orderBy: [{ featured: "desc" }, { startDate: "asc" }],
      })
      .catch(() => []),
    prisma.hackathon
      .findMany({
        orderBy: [{ featured: "desc" }, { startDate: "desc" }, { createdAt: "asc" }],
      })
      .catch(() => []),
  ]);

  const upcomingOps = operations.filter(
    (op) => op.category === "UPCOMING" || op.status === "PLANNED"
  );
  const activeOps = operations.filter((op) => op.status === "IN_PROGRESS");
  const nextUpcoming = upcomingOps.find((op) => op.startDate);

  return (
    <PageShell
      badge="Activities & Command Schedule"
      title="Events, Sprints & Hackathons"
      subtitle="Unified calendar of upcoming operations, live team workshops, active engineering sprints, and verified hackathon participations."
      actions={
        <div className="flex flex-wrap gap-2">
          <Link
            href="/operations"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-mono text-cyan-200 hover:bg-cyan-500/20 transition-colors"
          >
            <Radar className="h-3.5 w-3.5" />
            Control Center
          </Link>
          <Link
            href="/hackathons"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Zap className="h-3.5 w-3.5" />
            Hackathon Archive
          </Link>
        </div>
      }
    >
      <div className="space-y-12">
        {nextUpcoming && (
          <section className="glass-panel cyber-border rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-violet-950/45 via-obsidian/85 to-cyan-950/35">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Next Scheduled Activation
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold gradient-text">
                  {nextUpcoming.name}
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                  {nextUpcoming.description}
                </p>
                <div className="flex flex-wrap gap-3 font-mono text-xs text-violet-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                    {formatDate(nextUpcoming.startDate)}
                  </span>
                  {nextUpcoming.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-violet-400" />
                      {nextUpcoming.location}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-start lg:items-end gap-4">
                <CountdownTimer
                  targetDate={
                    nextUpcoming.startDate ? nextUpcoming.startDate.toISOString() : null
                  }
                />
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/operations/${nextUpcoming.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Open Operation Brief <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold hover:bg-white/10"
                  >
                    Join Crew <Rocket className="h-3.5 w-3.5 text-cyan-300" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Active & Upcoming Operations Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
                Live Pipeline
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Active &amp; Upcoming Operations ({activeOps.length + upcomingOps.length})
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <Link href="/operations/upcoming" className="text-cyan-300 hover:underline">
                Upcoming Only
              </Link>
              <Link href="/operations/past" className="text-violet-300 hover:underline">
                Past Archive
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {operations.map((op) => (
              <Link
                key={op.id}
                href={`/operations/${op.slug}`}
                className="glass-card rounded-3xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-violet-500/35 bg-violet-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-violet-300">
                      {OPERATION_CATEGORY_LABELS[op.category] || op.category}
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300">
                      {OPERATION_STATUS_LABELS[op.status] || op.status}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{op.name}</h3>
                  <p className="text-sm text-muted line-clamp-3 leading-relaxed">
                    {op.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-violet-400" />
                      {op.startDate ? formatDate(op.startDate) : "Flexible Window"}
                    </span>
                    <span className="text-cyan-300">{op.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{ width: `${op.progress}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Hackathons & Competition Timeline */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.24em] text-violet-400">
                Arena &amp; Competitions
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Verified Hackathon Participation Log ({hackathons.length})
              </h2>
            </div>
            <Link
              href="/hackathons"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 hover:underline"
            >
              View Detailed Timeline <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {hackathons.map((h) => (
              <Link
                key={h.id}
                href={`/hackathons#${h.slug}`}
                className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-cyan-300">
                    <Flag className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{h.organizer || "Official Arena"}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold">{h.eventName}</h3>
                  {h.projectDeveloped && (
                    <p className="text-xs text-muted">
                      Built: <span className="text-violet-200">{h.projectDeveloped}</span>
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-full border border-violet-500/35 bg-violet-500/10 px-2.5 py-1 font-mono text-[10px] uppercase text-violet-200">
                  {h.verifiedWinner ? "Verified Award" : "Participated"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
