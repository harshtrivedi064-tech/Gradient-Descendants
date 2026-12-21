import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";
import { blogPostSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const includeDrafts = req.nextUrl.searchParams.get("all") === "true";
  if (includeDrafts) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const posts = await prisma.blogPost.findMany({
    where: includeDrafts ? undefined : { published: true },
    orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = blogPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blog post payload" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    const exists = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const slug = exists
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const post = await prisma.blogPost.create({
      data: {
        ...parsed.data,
        slug,
        authorId: auth.session.userId,
        publishedAt: parsed.data.published ? new Date() : null,
      },
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Create blog error:", error);
    return NextResponse.json({ error: "Failed to create blog post" }, { status: 500 });
  }
}
