import { NextRequest, NextResponse } from "next/server";
import { uploadImageToR2 } from "@/lib/r2Storage";
import { verifySessionWithBackend } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await verifySessionWithBackend(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentication required to upload media." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "logos";
    const requestedSchoolCode = (formData.get("schoolCode") as string) || "";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image file provided in request." },
        { status: 400 }
      );
    }

    let scopedSchoolCode = "PLATFORM";
    if (session.userType === "SCHOOL_USER") {
      if (!session.tenant?.schoolCode) {
        return NextResponse.json(
          { success: false, error: "Verified tenant context is required." },
          { status: 403 }
        );
      }
      scopedSchoolCode = session.tenant.schoolCode;
    } else if (requestedSchoolCode.trim()) {
      scopedSchoolCode = requestedSchoolCode.trim().toUpperCase();
    }

    const isAdmissionMedia =
      folder.startsWith("admissions") ||
      folder.startsWith("students") ||
      session.userType === "SCHOOL_USER";

    const result = await uploadImageToR2(file, {
      folder,
      schoolCode: scopedSchoolCode,
      privateTenantMedia: isAdmissionMedia,
    });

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
