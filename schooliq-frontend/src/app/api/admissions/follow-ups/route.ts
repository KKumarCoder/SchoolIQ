import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return proxyToBackend(req, "/api/admissions/follow-ups", { method: "GET" });
}

export async function POST(req: NextRequest) {
  return proxyToBackend(req, "/api/admissions/follow-ups", { method: "POST" });
}

