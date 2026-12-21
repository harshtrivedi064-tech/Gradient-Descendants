import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { LabClient } from "@/components/lab/LabClient";

export const dynamic = "force-dynamic";

export default async function InnovationLabPage() {
  const researchOps = await prisma.operation
    .findMany({
      where: { category: "RESEARCH" },
      orderBy: { createdAt: "desc" },
    })
    .catch(() => []);

  return (
    <PageShell
      badge="R&D Sandbox"
      title="Innovation Lab"
      subtitle="Our experimental proving ground for applied artificial intelligence, cybersecurity defense, and interactive 3D web engineering."
    >
      <LabClient
        researchOps={researchOps.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          description: r.description,
          progress: r.progress,
          goals: r.goals,
        }))}
      />
    </PageShell>
  );
}
