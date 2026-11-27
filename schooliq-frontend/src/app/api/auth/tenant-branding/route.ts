import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code") || "";
  if (!code.trim()) {
    return NextResponse.json(
      { success: false, message: "Query parameter 'code' is required." },
      { status: 400 }
    );
  }

  try {
    const backendRes = await fetch(
      `${getBackendBaseUrl()}/api/auth/tenant-branding?code=${encodeURIComponent(code.trim())}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendRes.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to resolve tenant branding." },
      { status: 502 }
    );
  }
}

