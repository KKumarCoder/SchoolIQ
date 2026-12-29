import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/voice-ai/${path.join("/")}`, { method: "GET" });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/voice-ai/${path.join("/")}`, { method: "POST" });
}
