import { prisma } from "@/lib/prisma";

export async function getSiteSettingsMap(): Promise<Record<string, string>> {
  const defaults: Record<string, string> = {
    teamName: "GRADIENT DESCENDANTS",
    heroTagline: "We Don't Follow the Future. We Engineer It.",
    commandStatus: "OPERATIONAL",
    recruitmentOpen: "true",
    recruitmentNotice:
      "Cohort applications are open for builders, researchers, designers, and security enthusiasts.",
    contactEmail: "contact@gradientdescendants.org",
    locationHub: "India • Global Remote",
    githubOrgUrl: "https://github.com",
    linkedinUrl: "https://linkedin.com",
    xUrl: "https://x.com",
  };

  try {
    const rows = await prisma.siteSetting.findMany();
    for (const row of rows) {
      defaults[row.key] = row.value;
    }
  } catch {
    // Return defaults if DB is not yet initialized during static build
  }

  return defaults;
}

export async function getLiveStatistics() {
  try {
    const [
      teamMembers,
      projects,
      hackathons,
      upcomingOperations,
      achievements,
      activeOperations,
    ] = await Promise.all([
      prisma.teamMember.count({ where: { active: true } }),
      prisma.project.count(),
      prisma.hackathon.count(),
      prisma.operation.count({ where: { category: "UPCOMING" } }),
      prisma.achievement.count({ where: { verified: true } }),
      prisma.operation.count({ where: { status: "IN_PROGRESS" } }),
    ]);

    return {
      teamMembers,
      projects,
      hackathons,
      upcomingOperations,
      achievements,
      activeOperations,
    };
  } catch {
    return {
      teamMembers: 0,
      projects: 0,
      hackathons: 0,
      upcomingOperations: 0,
      achievements: 0,
      activeOperations: 0,
    };
  }
}
