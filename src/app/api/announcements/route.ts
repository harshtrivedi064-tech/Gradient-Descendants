import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAuth } from "@/lib/auth";
import { announcementSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "true";
  if (includeAll) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const announcements = await prisma.announcement.findMany({
    where: includeAll ? undefined : { active: true },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ announcements });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid announcement" },
        { status: 400 }
      );
    }

    const { expiresAt, ...rest } = parsed.data;
    const announcement = await prisma.announcement.create({
      data: {
        ...rest,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (error) {
    console.error("Create announcement error:", error);
    return NextResponse.json(
      { error: "Failed to create announcement" },
      { status: 500 }
    );
  }
}
