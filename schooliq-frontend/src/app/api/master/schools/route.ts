import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4000";

// GET /api/master/schools — Fetch all registered schools via NestJS Backend
export async function GET() {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/master/schools`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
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
      headers: {
        "Content-Type": "application/json",
      },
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
