import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAuth } from "@/lib/auth";
import { memberSelfProfileSchema } from "@/lib/validators";

async function resolveLinkedMember(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { teamMember: true },
  });
  if (!user) return { user: null, member: null };

  if (user.teamMember) {
    return { user, member: user.teamMember };
  }

  // Auto-link by email if a matching TeamMember profile exists
  const byEmail = await prisma.teamMember.findFirst({
    where: { email: { equals: user.email, mode: "insensitive" } },
  });

  if (byEmail) {
    await prisma.user.update({
      where: { id: user.id },
      data: { teamMemberId: byEmail.id },
    });
    return { user, member: byEmail };
  }

  return { user, member: null };
}

export async function GET() {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR", "MEMBER"]);
  if (auth.errorResponse) return auth.errorResponse;

  const { user, member } = await resolveLinkedMember(auth.session.userId);
  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
      teamMemberId: member?.id || null,
    },
    member,
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR", "MEMBER"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = memberSelfProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile payload" },
        { status: 400 }
      );
    }

    const { user, member } = await resolveLinkedMember(auth.session.userId);
    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const userUpdate: {
      name: string;
      avatarUrl?: string | null;
      passwordHash?: string;
    } = {
      name: parsed.data.name,
      avatarUrl: parsed.data.imageUrl,
    };

    if (parsed.data.newPassword) {
      userUpdate.passwordHash = await hashPassword(parsed.data.newPassword);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: userUpdate,
    });

    if (!member) {
      return NextResponse.json(
        {
          error:
            "Your account is not linked to a Team Directory profile yet. Ask a Founder or Admin to link your profile.",
        },
        { status: 404 }
      );
    }

    const updatedMember = await prisma.teamMember.update({
      where: { id: member.id },
      data: {
        name: parsed.data.name,
        imageUrl: parsed.data.imageUrl,
        bio: parsed.data.bio,
        skills: parsed.data.skills,
        githubUrl: parsed.data.githubUrl,
        linkedinUrl: parsed.data.linkedinUrl,
        portfolioUrl: parsed.data.portfolioUrl,
      },
    });

    return NextResponse.json({ member: updatedMember });
  } catch (error) {
    console.error("Update own member profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
