import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  getBackendBaseUrl,
  getTokenFromRequest,
} from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const token = getTokenFromRequest(req);
  if (token) {
    try {
      await fetch(`${getBackendBaseUrl()}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });
    } catch {
      // Cookie must still be cleared even if backend logout audit call cannot reach server
    }
  }

  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  return res;
}
