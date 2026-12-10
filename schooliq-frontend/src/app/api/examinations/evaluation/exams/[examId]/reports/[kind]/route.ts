import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl, getTokenFromRequest } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ examId: string; kind: string }> }
) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const { examId, kind } = await context.params;
  const backendRes = await fetch(
    `${getBackendBaseUrl()}/api/examinations/evaluation/exams/${encodeURIComponent(
      examId
    )}/reports/${encodeURIComponent(kind)}${req.nextUrl.search || ""}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!backendRes.ok) {
    const errJson = await backendRes.json().catch(() => ({}));
    return NextResponse.json(
      { success: false, error: errJson?.message || errJson?.error || "Report PDF failed" },
      { status: backendRes.status }
    );
  }

  const buf = await backendRes.arrayBuffer();
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        backendRes.headers.get("content-disposition") ||
        `attachment; filename="${kind}"`,
      "Cache-Control": "no-store",
    },
  });
}

