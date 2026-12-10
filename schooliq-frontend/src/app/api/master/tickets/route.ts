import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const qs = req.nextUrl.searchParams.toString();
  const path = qs ? `/api/master/tickets?${qs}` : "/api/master/tickets";
  return proxyToBackend(req, path, { method: "GET" });
}

