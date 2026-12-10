import { NextRequest, NextResponse } from "next/server";
import {
  getBackendBaseUrl,
  getTokenFromRequest,
  verifySessionWithBackend,
} from "@/lib/authCookie";
import {
  renderOmrDocumentHtml,
  type OmrRenderPayloadInput,
} from "@/lib/omrSheetRenderer";
import {
  compileHtmlToPdfBuffer,
  findHeadlessBrowser,
} from "@/lib/serverPdfCompiler";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const token = getTokenFromRequest(req);
  const { id } = await context.params;
  if (!token || !id) {
    return NextResponse.json(
      { success: false, error: "Valid sheet id and token required." },
      { status: 400 }
    );
  }

  const backendRes = await fetch(
    `${getBackendBaseUrl()}/api/examinations/omr/sheets/${encodeURIComponent(
      id
    )}/render-payload?download=true`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  const payloadJson = await backendRes.json().catch(() => null);
  if (!backendRes.ok || !payloadJson?.success || !payloadJson?.render) {
    return NextResponse.json(
      {
        success: false,
        error:
          payloadJson?.message ||
          payloadJson?.error ||
          "Unable to fetch authorized OMR sheet render payload.",
      },
      { status: backendRes.status || 400 }
    );
  }

  if (!findHeadlessBrowser()) {
    return NextResponse.json(
      {
        success: false,
        error: "Headless Chrome/Edge binary not found for OMR PDF generation.",
      },
      { status: 501 }
    );
  }

  try {
    const render = payloadJson.render as OmrRenderPayloadInput;
    const html = renderOmrDocumentHtml(
      [render],
      `OMR-${render.student.rollNo || render.student.admissionNo}`
    );
    const pdfBytes = await compileHtmlToPdfBuffer(
      html,
      session.tenant?.schoolCode
    );

    const safeFileName = `${render.student.rollNo || render.student.admissionNo}-${
      render.student.fullName
    }-Set-${render.sheet.paperSetCode}`
      .replace(/[^a-zA-Z0-9._-]+/g, "_")
      .slice(0, 80);

    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "OMR PDF generation failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

