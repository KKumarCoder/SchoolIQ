import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  getBackendBaseUrl,
  getTokenFromRequest,
} from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 }
    );
  }

  try {
    const backendRes = await fetch(`${getBackendBaseUrl()}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));
    if (!backendRes.ok || !data?.success) {
      const res = NextResponse.json(
        { success: false, message: data?.message || "Session expired or invalid." },
        { status: backendRes.status === 403 ? 403 : 401 }
      );
      clearSessionCookie(res);
      return res;
    }

    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Authentication server unreachable." },
      { status: 502 }
    );
  }
}

