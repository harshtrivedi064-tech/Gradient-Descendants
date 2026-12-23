import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth } from "@/lib/auth";
import { adminUserUpdateSchema } from "@/lib/validators";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = adminUserUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    if (id === auth.session.userId && parsed.data.active === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own active session account" },
        { status: 400 }
      );
    }

    if (
      parsed.data.role === "CO_FOUNDER" &&
      auth.session.role !== "CO_FOUNDER"
    ) {
      return NextResponse.json(
        { error: "Only a Co-Founder can assign the CO_FOUNDER role" },
        { status: 403 }
      );
    }

    const updateData: {
      name?: string;
      role?: "CO_FOUNDER" | "ADMIN" | "EDITOR" | "MEMBER";
      active?: boolean;
      teamMemberId?: string | null;
      passwordHash?: string;
    } = {};

    if (parsed.data.name !== undefined) updateData.name = parsed.data.name.trim();
    if (parsed.data.role !== undefined) updateData.role = parsed.data.role;
    if (parsed.data.active !== undefined) updateData.active = parsed.data.active;
    if (parsed.data.teamMemberId !== undefined) {
      updateData.teamMemberId = parsed.data.teamMemberId || null;
    }
    if (parsed.data.password) {
      updateData.passwordHash = await hashPassword(parsed.data.password);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        teamMemberId: true,
        teamMember: {
          select: { id: true, name: true, badgeCode: true, designation: true },
        },
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Update admin user error:", error);
    return NextResponse.json(
      { error: "Failed to update account" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await params;
  if (id === auth.session.userId) {
    return NextResponse.json(
      { error: "You cannot delete your own logged-in account" },
      { status: 400 }
    );
  }

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
