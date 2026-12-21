import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { formatDate } from "@/lib/utils";
import { Award, CheckCircle2, ExternalLink, ShieldAlert, Trophy } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AchievementsPage() {
  const achievements = await prisma.achievement
    .findMany({
      where: { verified: true },
      include: { hackathon: true, project: true },
      orderBy: [{ achievedDate: "desc" }, { createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Verified Wall"
      title="Achievements & Milestones"
      subtitle="Only verified competition awards, institutional recognitions, and confirmed milestones logged by Gradient Descendants administrators appear here."
      actions={
        <Link
          href="/hackathons"
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30"
        >
          View Hackathon Archive
        </Link>
      }
    >
      {achievements.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="font-display text-2xl font-bold">
            No Verified Achievements Logged Yet
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Gradient Descendants strictly prohibits fabricated awards or
            unverified claims. Verified competition placements and official
            recognitions can be published anytime from the Admin Dashboard.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/hackathons"
              className="rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Inspect Hackathon Participation Records
            </Link>
            <Link
              href="/admin?tab=achievements"
              className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold hover:bg-white/10"
            >
              Admin Verification Panel
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((item) => (
            <article
              key={item.id}
              className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Verified
                  </span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/30">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      {item.title}
                    </h3>
                    {item.issuer && (
                      <p className="text-xs text-muted">{item.issuer}</p>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-muted">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-violet-400" />
                  {formatDate(item.achievedDate)}
                </span>
                {item.proofUrl && (
                  <a
                    href={item.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                  >
                    Proof <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
