import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { TiltCard } from "@/components/effects/TiltCard";
import {
  Edit3,
  Github,
  Globe,
  Linkedin,
  Mail,
  Sparkles,
  Twitter,
  UserCheck,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function FoundersPage() {
  const founders = await prisma.founder
    .findMany({ orderBy: { displayOrder: "asc" } })
    .catch(() => []);

  return (
    <PageShell
      badge="Leadership Matrix"
      title="Our Founders"
      subtitle="The co-founders architecting Gradient Descendants. Profile photographs, biographies, links, and verified contributions are managed directly via the Admin Dashboard."
      actions={
        <Link
          href="/admin?tab=founders"
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30 transition-colors"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit Founder Profiles in Admin
        </Link>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {founders.map((founder) => (
          <TiltCard
            key={founder.id}
            maxTilt={4}
            className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 border border-violet-500/30 hover:border-cyan-400/50 transition-all"
          >
            <div className="space-y-6">
              {/* Header with Photo */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="relative h-28 w-28 shrink-0 rounded-2xl overflow-hidden border-2 border-violet-500/40 bg-gradient-to-br from-violet-600/30 via-indigo-900/40 to-cyan-500/20 flex items-center justify-center">
                  {founder.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={founder.photoUrl}
                      alt={founder.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-3xl font-extrabold gradient-text">
                      {founder.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                      <UserCheck className="h-3 w-3" />
                      {founder.roleTitle}
                    </span>
                    {founder.isPlaceholderBio && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-300">
                        Editable Placeholder
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-3xl font-extrabold">
                    {founder.name}
                  </h2>
                  {founder.email && (
                    <a
                      href={`mailto:${founder.email}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-cyan-300"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {founder.email}
                    </a>
                  )}
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300">
                  Biography
                </h3>
                <p className="text-sm text-muted leading-relaxed whitespace-pre-line">
                  {founder.bio}
                </p>
              </div>

              {/* Skills */}
              {founder.skills.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Core Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {founder.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs text-violet-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Interests */}
              {founder.technicalInterests.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-violet-300 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                    Technical Interests
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {founder.technicalInterests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects & Contributions */}
              {(founder.projectsSummary || founder.contributionsSummary) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {founder.projectsSummary && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                        Projects
                      </span>
                      <p className="text-xs text-muted leading-relaxed">
                        {founder.projectsSummary}
                      </p>
                    </div>
                  )}
                  {founder.contributionsSummary && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300">
                        Contributions
                      </span>
                      <p className="text-xs text-muted leading-relaxed">
                        {founder.contributionsSummary}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Social Links */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
              {founder.githubUrl ? (
                <a
                  href={founder.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs hover:border-violet-400 transition-colors"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-500">
                  <Github className="h-3.5 w-3.5" /> GitHub (Set in Admin)
                </span>
              )}

              {founder.linkedinUrl ? (
                <a
                  href={founder.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs hover:border-cyan-400 transition-colors"
                >
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-500">
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn (Set in Admin)
                </span>
              )}

              {founder.twitterUrl && (
                <a
                  href={founder.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs hover:border-cyan-400 transition-colors"
                >
                  <Twitter className="h-3.5 w-3.5" /> X / Twitter
                </a>
              )}

              {founder.websiteUrl && (
                <a
                  href={founder.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs hover:border-cyan-400 transition-colors"
                >
                  <Globe className="h-3.5 w-3.5" /> Portfolio
                </a>
              )}
            </div>
          </TiltCard>
        ))}
      </div>
    </PageShell>
  );
}
