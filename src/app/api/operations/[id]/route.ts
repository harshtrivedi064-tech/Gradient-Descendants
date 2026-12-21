import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { operationSchema } from "@/lib/validators";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const operation = await prisma.operation.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      assignments: { include: { teamMember: true } },
      galleryItems: true,
    },
  });

  if (!operation) {
    return NextResponse.json({ error: "Operation not found" }, { status: 404 });
  }
  return NextResponse.json({ operation });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = operationSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const { assignedMemberIds, startDate, endDate, ...rest } = parsed.data;

    if (assignedMemberIds) {
      await prisma.operationAssignment.deleteMany({ where: { operationId: id } });
      if (assignedMemberIds.length > 0) {
        await prisma.operationAssignment.createMany({
          data: assignedMemberIds.map((teamMemberId) => ({
            operationId: id,
            teamMemberId,
          })),
        });
      }
    }

    const operation = await prisma.operation.update({
      where: { id },
      data: {
        ...rest,
        startDate:
          startDate === undefined ? undefined : startDate ? new Date(startDate) : null,
        endDate:
          endDate === undefined ? undefined : endDate ? new Date(endDate) : null,
      },
      include: { assignments: { include: { teamMember: true } } },
    });

    return NextResponse.json({ operation });
  } catch (error) {
    console.error("Update operation error:", error);
    return NextResponse.json({ error: "Failed to update operation" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  await prisma.operation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
