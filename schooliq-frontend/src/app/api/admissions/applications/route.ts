import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return proxyToBackend(req, "/api/admissions/applications", { method: "GET" });
}

export async function POST(req: NextRequest) {
  return proxyToBackend(req, "/api/admissions/applications", { method: "POST" });
}

