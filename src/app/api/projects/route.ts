import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { projectSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  const projects = await prisma.project.findMany({
    include: {
      contributors: { include: { teamMember: true } },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid project data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.title);
    const exists = await prisma.project.findUnique({ where: { slug: baseSlug } });
    const slug = exists
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const project = await prisma.project.create({
      data: {
        ...parsed.data,
        slug,
      },
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
