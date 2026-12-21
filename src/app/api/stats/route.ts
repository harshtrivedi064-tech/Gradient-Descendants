import { NextResponse } from "next/server";
import { getLiveStatistics } from "@/lib/settings";

export async function GET() {
  const stats = await getLiveStatistics();
  return NextResponse.json(stats);
}
