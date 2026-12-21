import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import {
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  formatDate,
} from "@/lib/utils";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  MapPin,
  Target,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OperationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const op = await prisma.operation
    .findUnique({
      where: { slug },
      include: {
        assignments: { include: { teamMember: true } },
        galleryItems: true,
      },
    })
    .catch(() => null);

  if (!op) notFound();

  return (
    <PageShell
      badge={OPERATION_CATEGORY_LABELS[op.category] || op.category}
      title={op.name}
      subtitle={op.description}
      actions={
        <Link
          href="/operations"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Operations
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {op.coverImage && (
            <div className="rounded-3xl overflow-hidden border border-violet-500/30 max-h-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={op.coverImage}
                alt={op.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {op.category === "UPCOMING" && op.startDate && (
            <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-cyan-400/30">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                  Launch Countdown
                </p>
                <p className="text-xs text-muted mt-1">
                  Target Start: {formatDate(op.startDate)}
                </p>
              </div>
              <CountdownTimer targetDate={op.startDate} />
            </div>
          )}

          {/* Goals */}
          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Target className="h-5 w-5 text-cyan-400" />
              Operation Goals
            </h2>
            {op.goals.length === 0 ? (
              <p className="text-sm text-muted">No goals recorded yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {op.goals.map((g, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/10 p-3.5 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Documentation */}
          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-violet-400" />
              Documentation &amp; Briefing
            </h2>
            <div className="text-sm text-muted leading-relaxed whitespace-pre-line">
              {op.documentation ||
                "Detailed technical documentation can be added from the Admin Dashboard."}
            </div>
          </section>

          {/* Results */}
          {op.results && (
            <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-3 border border-emerald-500/30">
              <h2 className="font-display text-xl font-bold text-emerald-300">
                Verified Results &amp; Outcomes
              </h2>
              <p className="text-sm text-muted whitespace-pre-line">
                {op.results}
              </p>
            </section>
          )}

          {/* Gallery */}
          {(op.gallery.length > 0 || op.galleryItems.length > 0) && (
            <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold">
                Operation Gallery
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {op.gallery.map((url, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={idx}
                    src={url}
                    alt={`${op.name} gallery ${idx + 1}`}
                    className="rounded-2xl border border-white/10 object-cover h-48 w-full"
                  />
                ))}
                {op.galleryItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl overflow-hidden border border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-48 w-full object-cover"
                    />
                    <p className="p-2.5 text-xs text-muted">{item.title}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Telemetry */}
        <aside className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
              Mission Telemetry
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Status</span>
                <span className="font-mono text-cyan-300">
                  {OPERATION_STATUS_LABELS[op.status] || op.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Start Date</span>
                <span className="font-mono inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-violet-400" />
                  {formatDate(op.startDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">End Date</span>
                <span className="font-mono">{formatDate(op.endDate)}</span>
              </div>
              {op.location && (
                <div className="flex justify-between">
                  <span className="text-muted">Location</span>
                  <span className="font-mono inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    {op.location}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="flex justify-between font-mono text-xs">
                <span>Completion</span>
                <span className="text-cyan-300">{op.progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                  style={{ width: `${op.progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Assigned Squad
            </h3>
            {op.assignments.length === 0 ? (
              <p className="text-xs text-muted">
                No squad members assigned yet. Assign members in Admin Dashboard.
              </p>
            ) : (
              <div className="space-y-2.5">
                {op.assignments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl bg-white/5 border border-white/10 p-3"
                  >
                    <p className="text-sm font-semibold">{a.teamMember.name}</p>
                    <p className="text-xs text-cyan-300">
                      {a.roleInOperation} • {a.teamMember.designation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
