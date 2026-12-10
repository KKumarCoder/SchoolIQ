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
  buildZipArchive,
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

  const token = getTokenFromRequest(req);
  const body = await req.json().catch(() => null);
  const sheetIds: string[] = Array.isArray(body?.sheetIds)
    ? Array.from(
        new Set(
          body.sheetIds
            .map((s: unknown) => (typeof s === "string" ? s.trim() : ""))
            .filter(Boolean)
        )
      )
    : [];
  const mode: "combined_pdf" | "zip" =
    body?.mode === "zip" ? "zip" : "combined_pdf";

  if (!token || sheetIds.length === 0) {
    return NextResponse.json(
      { success: false, error: "Select at least one active OMR sheet to export." },
      { status: 400 }
    );
  }
  if (sheetIds.length > 100) {
    return NextResponse.json(
      {
        success: false,
        error: "Bulk synchronous export supports up to 100 sheets per batch.",
      },
      { status: 400 }
    );
  }
  if (!findHeadlessBrowser()) {
    return NextResponse.json(
      {
        success: false,
        error: "Headless Chrome/Edge binary not found for OMR bulk PDF generation.",
      },
      { status: 501 }
    );
  }

  const renders: OmrRenderPayloadInput[] = [];
  for (const sheetId of sheetIds) {
    const res = await fetch(
      `${getBackendBaseUrl()}/api/examinations/omr/sheets/${encodeURIComponent(
        sheetId
      )}/render-payload?download=true`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success || !json?.render) {
      return NextResponse.json(
        {
          success: false,
          error:
            json?.message ||
            json?.error ||
            `Failed to authorize sheet "${sheetId}" for export.`,
        },
        { status: res.status || 400 }
      );
    }
    renders.push(json.render as OmrRenderPayloadInput);
  }

  try {
    if (mode === "combined_pdf") {
      const combinedHtml = renderOmrDocumentHtml(
        renders,
        `OMR-Batch-${renders.length}-Sheets`
      );
      const pdfBytes = await compileHtmlToPdfBuffer(
        combinedHtml,
        session.tenant?.schoolCode
      );
      return new NextResponse(new Uint8Array(pdfBytes), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="omr-sheets-batch-${renders.length}.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const zipEntries: Array<{ name: string; data: Buffer }> = [];
    for (let i = 0; i < renders.length; i += 1) {
      const render = renders[i];
      const html = renderOmrDocumentHtml(
        [render],
        `OMR-${render.student.rollNo || render.student.admissionNo}`
      );
      const pdfBuffer = await compileHtmlToPdfBuffer(
        html,
        session.tenant?.schoolCode
      );
      const safeName = `${String(i + 1).padStart(3, "0")}_${
        render.student.rollNo || render.student.admissionNo
      }_${render.student.fullName}_Set-${render.sheet.paperSetCode}`
        .replace(/[^a-zA-Z0-9._-]+/g, "_")
        .slice(0, 80);
      zipEntries.push({ name: `${safeName}.pdf`, data: pdfBuffer });
    }

    const zipBuffer = buildZipArchive(zipEntries);
    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="omr-sheets-zip-${renders.length}.zip"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Bulk OMR export failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

