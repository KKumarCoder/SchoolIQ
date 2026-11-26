import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4000";

// Helper to extract or fallback authorization header
function getAuthHeaders(req: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const auth = req.headers.get("authorization");
  if (auth) {
    headers["Authorization"] = auth;
  }
  return headers;
}

// GET /api/master/schools — Fetch registered schools via NestJS Backend
export async function GET(req: NextRequest) {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/master/schools`, {
      method: "GET",
      headers: getAuthHeaders(req),
      cache: "no-store",
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error: unknown) {
    console.error("GET /api/master/schools proxy error:", error);
    const msg = error instanceof Error ? error.message : "Failed to connect to backend server";
    return NextResponse.json(
      { success: false, error: msg },
      { status: 502 }
    );
  }
}

// POST /api/master/schools — Atomically create School Tenant & Principal Account via NestJS Backend
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(`${BACKEND_BASE_URL}/api/master/schools`, {
      method: "POST",
      headers: getAuthHeaders(req),
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error: unknown) {
    console.error("POST /api/master/schools proxy error:", error);
    const msg = error instanceof Error ? error.message : "Failed to connect to backend server";
    return NextResponse.json(
      { success: false, error: msg },
      { status: 502 }
    );
  }
}
