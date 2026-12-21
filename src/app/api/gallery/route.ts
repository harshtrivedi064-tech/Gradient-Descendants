import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { galleryItemSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const items = await prisma.galleryItem.findMany({
    where: category && category !== "ALL" ? { category } : undefined,
    include: { operation: { select: { name: true, slug: true } }, hackathon: { select: { eventName: true, slug: true } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = galleryItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid gallery item" },
        { status: 400 }
      );
    }

    const { takenAt, operationId, hackathonId, ...rest } = parsed.data;
    const item = await prisma.galleryItem.create({
      data: {
        ...rest,
        takenAt: takenAt ? new Date(takenAt) : null,
        operationId: operationId || null,
        hackathonId: hackathonId || null,
      },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("Create gallery item error:", error);
    return NextResponse.json(
      { error: "Failed to add gallery item" },
      { status: 500 }
    );
  }
}
