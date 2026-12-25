import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/founders",
    "/team",
    "/operations",
    "/operations/upcoming",
    "/operations/past",
    "/hackathons",
    "/events",
    "/projects",
    "/innovation-lab",
    "/achievements",
    "/gallery",
    "/join",
    "/contact",
    "/blog",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const [projects, operations, posts] = await Promise.all([
      prisma.project.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.operation.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...projects.map((p) => ({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: p.updatedAt,
      })),
      ...operations.map((o) => ({
        url: `${baseUrl}/operations/${o.slug}`,
        lastModified: o.updatedAt,
      })),
      ...posts.map((b) => ({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: b.updatedAt,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
