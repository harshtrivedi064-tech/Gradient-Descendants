import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  const [
    foundersCount,
    teamCount,
    operationsCount,
    upcomingOperationsCount,
    hackathonsCount,
    projectsCount,
    achievementsCount,
    applicationsTotal,
    pendingApplications,
    unreadMessages,
    blogCount,
    announcementsCount,
    galleryCount,
    subscribersCount,
    recentApplications,
    recentMessages,
  ] = await Promise.all([
    prisma.founder.count(),
    prisma.teamMember.count({ where: { active: true } }),
    prisma.operation.count(),
    prisma.operation.count({ where: { category: "UPCOMING" } }),
    prisma.hackathon.count(),
    prisma.project.count(),
    prisma.achievement.count({ where: { verified: true } }),
    prisma.application.count(),
    prisma.application.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.blogPost.count(),
    prisma.announcement.count({ where: { active: true } }),
    prisma.galleryItem.count(),
    prisma.newsletterSubscriber.count({ where: { active: true } }),
    prisma.application.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        departmentPreference: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.contactMessage.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    counts: {
      foundersCount,
      teamCount,
      operationsCount,
      upcomingOperationsCount,
      hackathonsCount,
      projectsCount,
      achievementsCount,
      applicationsTotal,
      pendingApplications,
      unreadMessages,
      blogCount,
      announcementsCount,
      galleryCount,
      subscribersCount,
    },
    recentApplications,
    recentMessages,
  });
}
