import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { ProjectsClient } from "@/components/projects/ProjectsClient";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project
    .findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Engineering Portfolio"
      title="Project Showcase"
      subtitle="Systems, platforms, and security architectures engineered by Gradient Descendants — including SehatSetu, Campus Connect, and IOT Security."
      actions={
        <Link
          href="/admin?tab=projects"
          className="rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30"
        >
          Manage Projects
        </Link>
      }
    >
      <ProjectsClient projects={projects} />
    </PageShell>
  );
}
