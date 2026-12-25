import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { formatDate } from "@/lib/utils";
import {
  Award,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileCheck2,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HackathonsPage() {
  const hackathons = await prisma.hackathon
    .findMany({
      include: { participants: { include: { teamMember: true } } },
      orderBy: [{ featured: "desc" }, { startDate: "desc" }, { createdAt: "asc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Arena Timeline"
      title="Hackathon Archive"
      subtitle="Verified participation log across national and regional engineering sprints. Competition wins are displayed only when verified by team administrators."
      actions={
        <Link
          href="/admin?tab=hackathons"
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Manage Hackathons
        </Link>
      }
    >
      <div className="relative border-l-2 border-violet-500/30 pl-5 sm:pl-10 space-y-6 sm:space-y-8 ml-3 sm:ml-4">
        {hackathons.map((h) => (
          <article
            key={h.id}
            id={h.slug}
            className="relative glass-card rounded-3xl p-5 sm:p-8 space-y-5 scroll-mt-28"
          >
            {/* Timeline Beacon */}
            <span
              className={`absolute -left-[29px] sm:-left-[49px] top-7 sm:top-8 flex h-4 w-4 items-center justify-center rounded-full ${
                h.verifiedWinner
                  ? "bg-amber-400 shadow-[0_0_16px_#fbbf24]"
                  : "bg-cyan-400 shadow-[0_0_14px_#22d3ee]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-void" />
            </span>

            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {h.verifiedWinner ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-0.5 font-mono text-[11px] text-amber-300">
                      <Award className="h-3.5 w-3.5" />
                      Verified Result / Winner
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-500/10 px-3 py-0.5 font-mono text-[11px] text-violet-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Official Participation Record
                    </span>
                  )}
                  {h.organizer && (
                    <span className="font-mono text-xs text-cyan-300">
                      {h.organizer}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  {h.eventName}
                </h2>
              </div>

              <div className="flex flex-wrap gap-3 text-xs font-mono text-muted">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5">
                  <Calendar className="h-3.5 w-3.5 text-violet-400" />
                  {h.startDate ? formatDate(h.startDate) : "Date Editable"}
                </span>
                {h.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    {h.location}
                  </span>
                )}
              </div>
            </div>

            {h.description && (
              <p className="text-sm text-muted leading-relaxed">
                {h.description}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {h.problemStatement && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                    Problem Statement
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {h.problemStatement}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Project Developed
                </span>
                <p className="text-sm font-semibold">
                  {h.projectDeveloped || "Editable in Admin Dashboard"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted mr-1">
                  <Users className="h-3.5 w-3.5 text-violet-400" />
                  Squad:
                </span>
                {h.teamMembersList.map((member) => (
                  <span
                    key={member}
                    className="rounded-md bg-white/5 border border-white/10 px-2.5 py-0.5 text-xs"
                  >
                    {member}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                {h.results && (
                  <span className="text-slate-300">Outcome: {h.results}</span>
                )}
                {h.certificateUrl && (
                  <a
                    href={h.certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                  >
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Certificate
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {h.photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {h.photos.map((photo, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={idx}
                    src={photo}
                    alt={`${h.eventName} photo ${idx + 1}`}
                    className="h-28 w-full rounded-xl object-cover border border-white/10"
                  />
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </PageShell>
  );
}
