import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { applicationCreateSchema } from "@/lib/validators";
import { getSiteSettingsMap } from "@/lib/settings";

export async function GET() {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const applications = await prisma.application.findMany({
    include: {
      reviewedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ applications });
}

export async function POST(req: NextRequest) {
  try {
    const settings = await getSiteSettingsMap();
    if (settings.recruitmentOpen === "false") {
      return NextResponse.json(
        { error: "Recruitment is currently closed. Check back for the next cohort." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = applicationCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid application data" },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: parsed.data,
    });
    return NextResponse.json(
      { application, message: "Application submitted successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create application error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
