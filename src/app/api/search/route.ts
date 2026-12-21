import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const [projects, operations, hackathons, members, posts] = await Promise.all([
      prisma.project.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { tagline: { contains: q, mode: "insensitive" } },
            { category: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { slug: true, title: true, tagline: true, category: true },
        take: 5,
      }),
      prisma.operation.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { slug: true, name: true, category: true, status: true },
        take: 5,
      }),
      prisma.hackathon.findMany({
        where: {
          OR: [
            { eventName: { contains: q, mode: "insensitive" } },
            { projectDeveloped: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { slug: true, eventName: true, organizer: true },
        take: 5,
      }),
      prisma.teamMember.findMany({
        where: {
          active: true,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { designation: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { slug: true, name: true, designation: true, department: true },
        take: 5,
      }),
      prisma.blogPost.findMany({
        where: {
          published: true,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
          ],
        },
        select: { slug: true, title: true, category: true },
        take: 5,
      }),
    ]);

    const results = [
      ...projects.map((p) => ({
        type: "Project",
        title: p.title,
        subtitle: p.tagline,
        href: `/projects/${p.slug}`,
      })),
      ...operations.map((o) => ({
        type: "Operation",
        title: o.name,
        subtitle: `${o.category} • ${o.status}`,
        href: `/operations/${o.slug}`,
      })),
      ...hackathons.map((h) => ({
        type: "Hackathon",
        title: h.eventName,
        subtitle: h.organizer || "Hackathon Archive",
        href: `/hackathons#${h.slug}`,
      })),
      ...members.map((m) => ({
        type: "Team",
        title: m.name,
        subtitle: m.designation,
        href: `/team?search=${encodeURIComponent(m.name)}`,
      })),
      ...posts.map((b) => ({
        type: "Blog",
        title: b.title,
        subtitle: b.category,
        href: `/blog/${b.slug}`,
      })),
    ];

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ results: [] }, { status: 500 });
  }
}
