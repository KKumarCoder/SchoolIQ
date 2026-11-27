import { NextRequest, NextResponse } from "next/server";
import { getBackendBaseUrl, setSessionCookie } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const backendRes = await fetch(`${getBackendBaseUrl()}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({
      success: false,
      message: "Invalid response from authentication server.",
    }));

    if (!backendRes.ok || !data?.success || !data?.token) {
      return NextResponse.json(
        {
          success: false,
          message: data?.message || "Invalid credentials.",
        },
        { status: backendRes.status >= 400 ? backendRes.status : 401 }
      );
    }

    const res = NextResponse.json(
      {
        success: true,
        userType: data.userType,
        redirectTo: data.redirectTo,
        user: data.user,
        tenant: data.tenant || null,
        schoolCode: data.schoolCode || data.tenant?.schoolCode || null,
        academicSession: data.academicSession,
        message: data.message,
      },
      { status: 200 }
    );

    setSessionCookie(res, data.token);
    return res;
  } catch (error: unknown) {
    console.error("POST /api/auth/login backend error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Authentication service is currently unreachable. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
