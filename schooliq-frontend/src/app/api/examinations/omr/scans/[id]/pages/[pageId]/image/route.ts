import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl, getTokenFromRequest } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string; pageId: string }> }
) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id, pageId } = await context.params;
  const kind = req.nextUrl.searchParams.get("kind") === "raw" ? "raw" : "aligned";

  const backendRes = await fetch(
    `${getBackendBaseUrl()}/api/examinations/omr/scans/${encodeURIComponent(
      id
    )}/pages/${encodeURIComponent(pageId)}/image?kind=${kind}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!backendRes.ok) {
    const errJson = await backendRes.json().catch(() => ({}));
    return NextResponse.json(
      { success: false, error: errJson?.message || errJson?.error || "Image not available" },
      { status: backendRes.status }
    );
  }

  const buf = await backendRes.arrayBuffer();
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": backendRes.headers.get("content-type") || "image/png",
      "Cache-Control": "no-store",
    },
  });
}
