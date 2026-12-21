import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { newsletterSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ subscribers });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();
    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { active: true, name: parsed.data.name || undefined },
      create: { email, name: parsed.data.name || null, active: true },
    });

    return NextResponse.json({ subscriber }, { status: 201 });
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json(
      { error: "Unable to subscribe right now" },
      { status: 500 }
    );
  }
}
