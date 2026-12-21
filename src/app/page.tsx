import { prisma } from "@/lib/prisma";
import { getLiveStatistics, getSiteSettingsMap } from "@/lib/settings";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, stats, operations, projects, announcements, hackathons] =
    await Promise.all([
      getSiteSettingsMap(),
      getLiveStatistics(),
      prisma.operation
        .findMany({
          orderBy: [{ featured: "desc" }, { startDate: "asc" }],
          take: 6,
        })
        .catch(() => []),
      prisma.project
        .findMany({
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          take: 3,
        })
        .catch(() => []),
      prisma.announcement
        .findMany({
          where: { active: true },
          orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
          take: 4,
        })
        .catch(() => []),
      prisma.hackathon
        .findMany({
          orderBy: { createdAt: "asc" },
          take: 7,
        })
        .catch(() => []),
    ]);

  return (
    <HomeClient
      tagline={
        settings.heroTagline || "We Don't Follow the Future. We Engineer It."
      }
      commandStatus={settings.commandStatus || "OPERATIONAL"}
      stats={stats}
      operations={operations.map((o) => ({
        id: o.id,
        slug: o.slug,
        name: o.name,
        category: o.category,
        status: o.status,
        description: o.description,
        startDate: o.startDate ? o.startDate.toISOString() : null,
        progress: o.progress,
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
      announcements={announcements.map((a) => ({
        id: a.id,
        title: a.title,
        message: a.message,
        type: a.type,
        linkUrl: a.linkUrl,
        linkLabel: a.linkLabel,
        createdAt: a.createdAt.toISOString(),
      }))}
      hackathons={hackathons.map((h) => ({
        id: h.id,
        slug: h.slug,
        eventName: h.eventName,
        organizer: h.organizer,
        verifiedWinner: h.verifiedWinner,
      }))}
    />
  );
}
