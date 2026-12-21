import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hackathonSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  const hackathons = await prisma.hackathon.findMany({
    include: {
      participants: { include: { teamMember: true } },
    },
    orderBy: [{ featured: "desc" }, { startDate: "desc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ hackathons });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = hackathonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid hackathon data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.eventName);
    const exists = await prisma.hackathon.findUnique({ where: { slug: baseSlug } });
    const slug = exists
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const { startDate, endDate, ...rest } = parsed.data;
    const hackathon = await prisma.hackathon.create({
      data: {
        ...rest,
        slug,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });
    return NextResponse.json({ hackathon }, { status: 201 });
  } catch (error) {
    console.error("Create hackathon error:", error);
    return NextResponse.json({ error: "Failed to create hackathon" }, { status: 500 });
  }
}
