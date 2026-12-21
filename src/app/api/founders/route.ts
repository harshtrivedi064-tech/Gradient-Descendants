import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { founderSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  const founders = await prisma.founder.findMany({
    orderBy: { displayOrder: "asc" },
  });
  return NextResponse.json({ founders });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = founderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid founder data" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(parsed.data.name);
    const founder = await prisma.founder.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
        slug: `${baseSlug}-${Date.now().toString(36).slice(-4)}`,
      },
    });
    return NextResponse.json({ founder }, { status: 201 });
  } catch (error) {
    console.error("Create founder error:", error);
    return NextResponse.json({ error: "Failed to create founder" }, { status: 500 });
  }
}
