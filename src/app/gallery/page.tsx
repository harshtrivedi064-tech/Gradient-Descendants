import Link from "next/link";
import { Image as ImageIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { GalleryClient } from "@/components/gallery/GalleryClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await prisma.galleryItem
    .findMany({
      include: {
        operation: { select: { name: true, slug: true } },
        hackathon: { select: { eventName: true, slug: true } },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <PageShell
      badge="Visual Evidence Archive"
      title="Media & Field Gallery"
      subtitle="Captured builds, hackathon demos, research sprints, and operation documentation from across Gradient Descendants."
      actions={
        <Link
          href="/admin?tab=gallery"
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-mono text-violet-200 hover:bg-violet-500/30 transition-colors"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Manage Gallery
        </Link>
      }
    >
      <GalleryClient
        items={items.map((item) => ({
          id: item.id,
          title: item.title,
          caption: item.caption,
          imageUrl: item.imageUrl,
          category: item.category,
          tags: item.tags,
          takenAt: item.takenAt ? item.takenAt.toISOString() : null,
          featured: item.featured,
          operation: item.operation,
          hackathon: item.hackathon,
        }))}
      />
    </PageShell>
  );
}
