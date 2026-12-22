import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { applicationUpdateSchema } from "@/lib/validators";
import { DEPARTMENT_LABELS, slugify } from "@/lib/utils";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = applicationUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const application = await prisma.application.update({
      where: { id },
      data: {
        status: parsed.data.status,
        adminNotes: parsed.data.adminNotes ?? undefined,
        reviewedById: auth.session.userId,
      },
    });

    let addedTeamMember = null;

    if (parsed.data.status === "APPROVED") {
      // Avoid duplicates if already added to team with this email
      const existingMember = application.email
        ? await prisma.teamMember.findFirst({
            where: {
              email: { equals: application.email, mode: "insensitive" },
            },
          })
        : null;

      if (!existingMember) {
        const baseSlug = slugify(application.name) || "member";
        const slugTaken = await prisma.teamMember.findUnique({
          where: { slug: baseSlug },
        });
        const slug = slugTaken
          ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
          : baseSlug;

        const memberCount = await prisma.teamMember.count();
        const badgeCode = `GD-${String(memberCount + 1).padStart(3, "0")}`;
        const deptLabel =
          DEPARTMENT_LABELS[application.departmentPreference] || "Engineering";
        const designation =
          parsed.data.designation?.trim() || `${deptLabel} Contributor`;

        addedTeamMember = await prisma.teamMember.create({
          data: {
            slug,
            name: application.name,
            email: application.email,
            designation,
            department: application.departmentPreference,
            roleType: "Core Member",
            skills: application.skills,
            bio: application.experience,
            githubUrl: application.githubUrl,
            portfolioUrl: application.portfolioUrl,
            badgeCode,
            active: true,
          },
        });
      } else if (!existingMember.active) {
        addedTeamMember = await prisma.teamMember.update({
          where: { id: existingMember.id },
          data: { active: true },
        });
      }
    }

    return NextResponse.json({ application, addedTeamMember });
  } catch (error) {
    console.error("Update application error:", error);
    return NextResponse.json(
      { error: "Failed to update application" },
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
  await prisma.application.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
