import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { hackathonSchema } from "@/lib/validators";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = hackathonSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid hackathon payload" },
        { status: 400 }
      );
    }

    const { startDate, endDate, ...rest } = parsed.data;
    const hackathon = await prisma.hackathon.update({
      where: { id },
      data: {
        ...rest,
        startDate:
          startDate === undefined ? undefined : startDate ? new Date(startDate) : null,
        endDate:
          endDate === undefined ? undefined : endDate ? new Date(endDate) : null,
      },
    });
    return NextResponse.json({ hackathon });
  } catch (error) {
    console.error("Update hackathon error:", error);
    return NextResponse.json({ error: "Failed to update hackathon" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  await prisma.hackathon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
