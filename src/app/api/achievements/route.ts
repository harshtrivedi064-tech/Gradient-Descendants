import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { achievementSchema } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const onlyVerified = req.nextUrl.searchParams.get("verified") === "true";
  const achievements = await prisma.achievement.findMany({
    where: onlyVerified ? { verified: true } : undefined,
    include: { hackathon: true, project: true },
    orderBy: [{ achievedDate: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ achievements });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = achievementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid achievement payload" },
        { status: 400 }
      );
    }

    const { achievedDate, hackathonId, projectId, ...rest } = parsed.data;
    const achievement = await prisma.achievement.create({
      data: {
        ...rest,
        achievedDate: achievedDate ? new Date(achievedDate) : null,
        hackathonId: hackathonId || null,
        projectId: projectId || null,
      },
    });
    return NextResponse.json({ achievement }, { status: 201 });
  } catch (error) {
    console.error("Create achievement error:", error);
    return NextResponse.json({ error: "Failed to create achievement" }, { status: 500 });
  }
}
