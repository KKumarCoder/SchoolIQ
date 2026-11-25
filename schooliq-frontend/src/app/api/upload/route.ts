import { NextRequest, NextResponse } from "next/server";
import { uploadImageToR2 } from "@/lib/r2Storage";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "logos";
    const schoolCode = (formData.get("schoolCode") as string) || "general";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file provided in request." },
        { status: 400 }
      );
    }

    const result = await uploadImageToR2(file, { folder, schoolCode });

    return NextResponse.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Image upload error";
    console.error("API /api/upload error:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    );
  }
}

