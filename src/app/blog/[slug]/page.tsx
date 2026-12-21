import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost
    .findUnique({ where: { slug } })
    .catch(() => null);

  if (!post || !post.published) notFound();

  return (
    <PageShell
      badge={post.category}
      title={post.title}
      subtitle={post.excerpt}
      actions={
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Blog
        </Link>
      }
    >
      <article className="glass-panel rounded-3xl p-6 sm:p-10 max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted border-b border-white/10 pb-4">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-violet-400" />
            {post.authorName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" />
            {formatDate(post.publishedAt || post.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-violet-400" />
            {post.readingTime} min read
          </span>
        </div>

        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full max-h-96 object-cover rounded-2xl border border-white/10"
          />
        )}

        <div className="space-y-4 text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
          {post.content}
        </div>

        {post.tags.length > 0 && (
          <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-xs text-violet-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </PageShell>
  );
}
