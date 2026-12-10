import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return proxyToBackend(req, "/api/master/notifications/preferences", { method: "GET" });
}

export async function PATCH(req: NextRequest) {
  return proxyToBackend(req, "/api/master/notifications/preferences", { method: "PATCH" });
}

