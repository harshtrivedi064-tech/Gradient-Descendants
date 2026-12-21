import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { formatDate } from "@/lib/utils";
import { ArrowRight, Bell, BookOpen, Clock, Pin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BlogAndAnnouncementsPage() {
  const [announcements, posts] = await Promise.all([
    prisma.announcement
      .findMany({
        where: { active: true },
        orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      })
      .catch(() => []),
    prisma.blogPost
      .findMany({
        where: { published: true },
        orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      })
      .catch(() => []),
  ]);

  return (
    <PageShell
      badge="Dispatches & Logs"
      title="Blog & Announcements"
      subtitle="Official team announcements, engineering logs, and technical insights from Gradient Descendants."
    >
      {/* Announcements */}
      <section className="mb-14 space-y-5">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Bell className="h-5 w-5 text-cyan-400" />
          Public Announcements
        </h2>
        {announcements.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-sm text-muted">
            No active announcements right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="glass-card rounded-2xl p-6 space-y-3 border border-violet-500/25"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300">
                    {a.type}
                  </span>
                  {a.pinned && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300">
                      <Pin className="h-3 w-3" /> Pinned
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold">{a.title}</h3>
                <p className="text-sm text-muted leading-relaxed">
                  {a.message}
                </p>
                <div className="flex items-center justify-between pt-2 text-xs font-mono text-muted">
                  <span>{formatDate(a.createdAt)}</span>
                  {a.linkUrl && (
                    <Link
                      href={a.linkUrl}
                      className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                    >
                      {a.linkLabel || "Open"} <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Blog Posts */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-violet-400" />
          Engineering Blog
        </h2>

        {posts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted">
            No published articles yet. Publish posts from the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`}>
                <article className="glass-card rounded-3xl overflow-hidden h-full flex flex-col justify-between">
                  <div>
                    {post.coverImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-44 w-full object-cover border-b border-white/10"
                      />
                    )}
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-cyan-400">{post.category}</span>
                        <span className="inline-flex items-center gap-1 text-muted">
                          <Clock className="h-3 w-3" /> {post.readingTime} min
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold">
                        {post.title}
                      </h3>
                      <p className="text-sm text-muted line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between text-xs text-muted">
                    <span>{post.authorName}</span>
                    <span className="font-mono text-cyan-300 inline-flex items-center gap-1">
                      Read <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
