import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { achievementSchema } from "@/lib/validators";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = achievementSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { achievedDate, hackathonId, projectId, ...rest } = parsed.data;
    const achievement = await prisma.achievement.update({
      where: { id },
      data: {
        ...rest,
        achievedDate:
          achievedDate === undefined
            ? undefined
            : achievedDate
            ? new Date(achievedDate)
            : null,
        hackathonId: hackathonId === "" ? null : hackathonId,
        projectId: projectId === "" ? null : projectId,
      },
    });
    return NextResponse.json({ achievement });
  } catch (error) {
    console.error("Update achievement error:", error);
    return NextResponse.json({ error: "Failed to update achievement" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  await prisma.achievement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
