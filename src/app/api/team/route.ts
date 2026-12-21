import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { teamMemberSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import type { Department } from "@prisma/client";

export async function GET(req: NextRequest) {
  const department = req.nextUrl.searchParams.get("department");
  const roleType = req.nextUrl.searchParams.get("role");
  const search = req.nextUrl.searchParams.get("search")?.trim();
  const includeInactive = req.nextUrl.searchParams.get("all") === "true";

  const where: {
    active?: boolean;
    department?: Department;
    roleType?: { contains: string; mode: "insensitive" };
    OR?: Array<{
      name?: { contains: string; mode: "insensitive" };
      designation?: { contains: string; mode: "insensitive" };
    }>;
  } = {};

  if (!includeInactive) {
    where.active = true;
  }
  if (department && department !== "ALL") {
    where.department = department as Department;
  }
  if (roleType && roleType !== "ALL") {
    where.roleType = { contains: roleType, mode: "insensitive" };
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { designation: { contains: search, mode: "insensitive" } },
    ];
  }

  const members = await prisma.teamMember.findMany({
    where,
    orderBy: [{ featured: "desc" }, { joiningDate: "asc" }],
  });

  return NextResponse.json({ members });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = teamMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid member data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.name);
    const existing = await prisma.teamMember.findUnique({ where: { slug: baseSlug } });
    const slug = existing
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const count = await prisma.teamMember.count();
    const badgeCode =
      parsed.data.badgeCode || `GD-${String(count + 1).padStart(3, "0")}`;

    const member = await prisma.teamMember.create({
      data: {
        name: parsed.data.name,
        slug,
        email: parsed.data.email || null,
        imageUrl: parsed.data.imageUrl,
        designation: parsed.data.designation,
        department: parsed.data.department,
        roleType: parsed.data.roleType,
        skills: parsed.data.skills,
        bio: parsed.data.bio,
        githubUrl: parsed.data.githubUrl,
        linkedinUrl: parsed.data.linkedinUrl,
        portfolioUrl: parsed.data.portfolioUrl,
        joiningDate: parsed.data.joiningDate
          ? new Date(parsed.data.joiningDate)
          : new Date(),
        badgeCode,
        featured: parsed.data.featured,
        active: parsed.data.active,
      },
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    console.error("Create member error:", error);
    return NextResponse.json({ error: "Failed to add team member" }, { status: 500 });
  }
}
