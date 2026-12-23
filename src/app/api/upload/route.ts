import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Public uploads are restricted strictly to recruitment resumes (PDF only)
    if (folder !== "resumes") {
      const session = await getSession();
      if (!session) {
        return NextResponse.json(
          { error: "Authentication required for media uploads" },
          { status: 401 }
        );
      }
      if (session.role === "MEMBER" && folder !== "member-profile") {
        return NextResponse.json(
          { error: "Members may only upload their own profile picture" },
          { status: 403 }
        );
      }
    } else if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Resume uploads must be PDF files" },
        { status: 400 }
      );
    }

    const saved = await saveUploadedFile(file, folder);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
