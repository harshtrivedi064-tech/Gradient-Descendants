import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { OperationsExplorer } from "@/components/operations/OperationsExplorer";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PastOperationsPage() {
  const ops = await prisma.operation
    .findMany({
      where: {
        OR: [{ category: "COMPLETED" }, { status: "COMPLETED" }],
      },
      include: {
        assignments: {
          include: {
            teamMember: { select: { id: true, name: true, designation: true } },
          },
        },
      },
      orderBy: [{ endDate: "desc" }, { updatedAt: "desc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Completed Archive"
      title="Past Operations"
      subtitle="Historical log of completed missions, technical retrospectives, documentation, and verified outcomes."
      actions={
        <Link
          href="/operations"
          className="rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30"
        >
          Back to Control Center
        </Link>
      }
    >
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
