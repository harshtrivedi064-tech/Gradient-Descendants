import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { PROJECT_STATUS_LABELS } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Github,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project
    .findUnique({
      where: { slug },
      include: { contributors: { include: { teamMember: true } } },
    })
    .catch(() => null);

  if (!project) notFound();

  return (
    <PageShell
      badge={project.category}
      title={project.title}
      subtitle={project.tagline}
      actions={
        <>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Projects
          </Link>
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/20 px-4 py-2 text-xs font-semibold text-white"
            >
              <Github className="h-3.5 w-3.5" />
              GitHub Repository
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white"
            >
              Live Deployment <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {project.coverImage && (
            <div className="rounded-3xl overflow-hidden border border-violet-500/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.coverImage}
                alt={project.title}
                className="w-full max-h-96 object-cover"
              />
            </div>
          )}

          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-3">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Layers className="h-5 w-5 text-cyan-400" />
              Project Overview
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed whitespace-pre-line">
              {project.overview}
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="glass-panel rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-violet-300">
                Problem Statement
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {project.problemStatement ||
                  "Editable via Admin Dashboard."}
              </p>
            </section>

            <section className="glass-panel rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-cyan-300">
                Our Solution
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {project.solution || "Editable via Admin Dashboard."}
              </p>
            </section>
          </div>

          <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Key Features
            </h2>
            {project.features.length === 0 ? (
              <p className="text-sm text-muted">
                No features added yet. Edit project in Admin Dashboard.
              </p>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.features.map((feat, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-white/10 p-3.5 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {project.screenshots.length > 0 && (
            <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold">Screenshots</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.screenshots.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={src}
                    alt={`${project.title} screenshot ${i + 1}`}
                    className="rounded-2xl border border-white/10 object-cover h-52 w-full"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
              Development Status
            </h3>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-3.5 py-1.5 font-mono text-xs text-violet-200">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              {PROJECT_STATUS_LABELS[project.status] || project.status}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              Technology Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-mono text-xs text-cyan-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Team Contributors
            </h3>
            <div className="space-y-2">
              {project.contributorsList.map((name) => (
                <div
                  key={name}
                  className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm font-medium"
                >
                  {name}
                </div>
              ))}
              {project.contributors.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-sm"
                >
                  <p className="font-medium">{c.teamMember.name}</p>
                  <p className="text-xs text-cyan-300">{c.contributionRole}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
