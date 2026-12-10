import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  return proxyToBackend(
    req,
    `/api/master/modules/${encodeURIComponent(key)}/test-runs`,
    { method: "POST" }
  );
}

