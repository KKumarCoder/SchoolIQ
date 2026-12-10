import { NextRequest, NextResponse } from "next/server";
import { verifySessionWithBackend } from "@/lib/authCookie";
import {
  compileHtmlToPdfBuffer,
  findHeadlessBrowser,
} from "@/lib/serverPdfCompiler";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await verifySessionWithBackend(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 }
    );
  }
  if (
    session.userType !== "SCHOOL_USER" ||
    !["PRINCIPAL", "VICE_PRINCIPAL", "TEACHER"].includes(session.user?.role || "")
  ) {
    return NextResponse.json(
      { success: false, error: "Authorized school teacher/admin session required." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const rawHtml = typeof body?.html === "string" ? body.html : "";
  const rawName =
    typeof body?.fileName === "string" && body.fileName.trim()
      ? body.fileName
      : typeof body?.filename === "string" && body.filename.trim()
        ? body.filename
        : "question-paper";
  if (!rawHtml.trim()) {
    return NextResponse.json(
      { success: false, error: "Printable HTML document payload is required." },
      { status: 400 }
    );
  }

  const safeFileName =
    rawName.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 64) || "question-paper";

  if (!findHeadlessBrowser()) {
    return NextResponse.json(
      {
        success: false,
        fallbackPrint: true,
        error: "Headless PDF browser not installed; use browser print fallback.",
      },
      { status: 501 }
    );
  }

  try {
    const pdfBytes = await compileHtmlToPdfBuffer(
      rawHtml,
      session.tenant?.schoolCode
    );
    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "PDF rendering failed";
    console.error("PDF export error:", msg);
    return NextResponse.json(
      { success: false, fallbackPrint: true, error: msg },
      { status: 500 }
    );
  }
}
