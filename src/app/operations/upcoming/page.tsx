import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { OperationsExplorer } from "@/components/operations/OperationsExplorer";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function UpcomingOperationsPage() {
  const ops = await prisma.operation
    .findMany({
      where: {
        OR: [{ category: "UPCOMING" }, { status: "PLANNED" }],
      },
      include: {
        assignments: {
          include: {
            teamMember: { select: { id: true, name: true, designation: true } },
          },
        },
      },
      orderBy: [{ startDate: "asc" }],
    })
    .catch(() => []);

  const nextOp = ops.find((o) => o.startDate);

  return (
    <PageShell
      badge="Launch Queue"
      title="Upcoming Operations"
      subtitle="Scheduled engineering sprints, upcoming hackathons, and pre-launch deployments with live countdown telemetry."
      actions={
        <Link
          href="/operations"
          className="rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30"
        >
          Back to Control Center
        </Link>
      }
    >
      {nextOp && (
        <div className="glass-panel rounded-3xl p-6 sm:p-10 mb-10 border border-cyan-400/35 bg-gradient-to-br from-violet-950/40 via-obsidian/80 to-cyan-950/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400">
              Primary Launch Target • {formatDate(nextOp.startDate)}
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold">
              {nextOp.name}
            </h2>
            <p className="text-sm text-muted">{nextOp.description}</p>
          </div>
          <CountdownTimer targetDate={nextOp.startDate} />
        </div>
      )}

      <OperationsExplorer
        hideCategoryFilter
        initialOperations={ops.map((o) => ({
          ...o,
          startDate: o.startDate ? o.startDate.toISOString() : null,
          endDate: o.endDate ? o.endDate.toISOString() : null,
        }))}
      />
    </PageShell>
  );
}
