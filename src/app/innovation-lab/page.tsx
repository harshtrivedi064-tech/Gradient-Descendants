import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { LabClient } from "@/components/lab/LabClient";

export const dynamic = "force-dynamic";

export default async function InnovationLabPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const resolvedParams = await searchParams;

  const [operations, projects] = await Promise.all([
    prisma.operation
      .findMany({
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
    prisma.project
      .findMany({
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
  ]);

  const researchOps = operations.filter((op) => op.category === "RESEARCH");

  return (
    <PageShell
      badge="R&D Command Studio"
      title="Innovation Lab"
      subtitle="Gradient Descendants' interactive engineering & R&D laboratory spanning AI/ML, Cybersecurity, Web Systems, IoT, Robotics, and Experimental Computing."
    >
      <LabClient
        initialTrack={resolvedParams?.track}
        researchOps={researchOps.map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          category: r.category,
          status: r.status,
          description: r.description,
          progress: r.progress,
          goals: r.goals,
        }))}
        allOps={operations.map((o) => ({
          id: o.id,
          slug: o.slug,
          name: o.name,
          category: o.category,
          status: o.status,
          description: o.description,
          progress: o.progress,
          goals: o.goals,
        }))}
        projects={projects.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          tagline: p.tagline,
          category: p.category,
          status: p.status,
          techStack: p.techStack,
        }))}
      />
    </PageShell>
  );
}
