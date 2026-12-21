import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { OperationsExplorer } from "@/components/operations/OperationsExplorer";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const ops = await prisma.operation
    .findMany({
      include: {
        assignments: {
          include: {
            teamMember: { select: { id: true, name: true, designation: true } },
          },
        },
      },
      orderBy: [{ featured: "desc" }, { startDate: "asc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Operations Control Center"
      title="Operations & Missions"
      subtitle="Centralized mission telemetry for upcoming sprints, active deployments, R&D tracks, hackathons, and internal team initiatives."
      actions={
        <>
          <Link
            href="/operations/upcoming"
            className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-mono text-cyan-200 hover:bg-cyan-500/20"
          >
            Upcoming Ops
          </Link>
          <Link
            href="/operations/past"
            className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono hover:bg-white/10"
          >
            Past Ops
          </Link>
        </>
      }
    >
      <OperationsExplorer
        initialOperations={ops.map((o) => ({
          ...o,
          startDate: o.startDate ? o.startDate.toISOString() : null,
          endDate: o.endDate ? o.endDate.toISOString() : null,
        }))}
      />
    </PageShell>
  );
}
