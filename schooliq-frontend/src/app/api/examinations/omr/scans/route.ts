import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl, getTokenFromRequest } from "@/lib/authCookie";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return proxyToBackend(req, "/api/examinations/omr/scans", { method: "GET" });
}

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  const rawBytes = await req.arrayBuffer();

  try {
    const backendRes = await fetch(`${getBackendBaseUrl()}/api/examinations/omr/scans`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(contentType ? { "Content-Type": contentType } : {}),
      },
      body: rawBytes,
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to forward scan upload";
    return NextResponse.json({ success: false, error: msg }, { status: 502 });
  }
}
