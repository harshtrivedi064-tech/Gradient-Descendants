import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getSiteSettingsMap } from "@/lib/settings";

export async function GET() {
  const settings = await getSiteSettingsMap();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(["CO_FOUNDER", "ADMIN"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await req.json()) as Record<string, string>;
    const entries = Object.entries(body).filter(
      ([key, val]) => typeof key === "string" && typeof val === "string"
    );

    await Promise.all(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value, group: "general" },
        })
      )
    );

    const updated = await getSiteSettingsMap();
    return NextResponse.json({ settings: updated });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Failed to update site settings" },
      { status: 500 }
    );
  }
}
