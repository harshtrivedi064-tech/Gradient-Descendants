import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { founderSchema } from "@/lib/validators";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = founderSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid founder payload" },
        { status: 400 }
      );
    }

    const founder = await prisma.founder.update({
      where: { id },
      data: {
        ...parsed.data,
        email: parsed.data.email === "" ? null : parsed.data.email,
      },
    });
    return NextResponse.json({ founder });
  } catch (error) {
    console.error("Update founder error:", error);
    return NextResponse.json({ error: "Failed to update founder" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  await prisma.founder.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
