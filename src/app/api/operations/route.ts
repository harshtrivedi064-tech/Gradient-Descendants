import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { operationSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import type { OperationCategory, OperationStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const status = req.nextUrl.searchParams.get("status");

  const where: { category?: OperationCategory; status?: OperationStatus } = {};
  if (category && category !== "ALL") {
    where.category = category as OperationCategory;
  }
  if (status && status !== "ALL") {
    where.status = status as OperationStatus;
  }

  const operations = await prisma.operation.findMany({
    where,
    include: {
      assignments: {
        include: {
          teamMember: {
            select: {
              id: true,
              name: true,
              designation: true,
              department: true,
              imageUrl: true,
            },
          },
        },
      },
    },
    orderBy: [{ featured: "desc" }, { startDate: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ operations });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN", "EDITOR"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = operationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid operation payload" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.slug || parsed.data.name);
    const exists = await prisma.operation.findUnique({ where: { slug: baseSlug } });
    const slug = exists
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const { assignedMemberIds, startDate, endDate, ...rest } = parsed.data;

    const operation = await prisma.operation.create({
      data: {
        ...rest,
        slug,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        assignments:
          assignedMemberIds && assignedMemberIds.length > 0
            ? {
                create: assignedMemberIds.map((teamMemberId) => ({
                  teamMemberId,
                })),
              }
            : undefined,
      },
      include: {
        assignments: { include: { teamMember: true } },
      },
    });

    return NextResponse.json({ operation }, { status: 201 });
  } catch (error) {
    console.error("Create operation error:", error);
    return NextResponse.json({ error: "Failed to create operation" }, { status: 500 });
  }
}
