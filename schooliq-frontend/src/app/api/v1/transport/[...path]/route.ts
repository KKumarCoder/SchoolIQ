import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/transport/${path.join("/")}`, { method: "GET" });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/transport/${path.join("/")}`, { method: "POST" });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/transport/${path.join("/")}`, { method: "PATCH" });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return proxyToBackend(req, `/api/v1/transport/${path.join("/")}`, { method: "DELETE" });
}
