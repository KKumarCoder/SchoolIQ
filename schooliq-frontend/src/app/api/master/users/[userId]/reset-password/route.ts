import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  const { userId } = await context.params;
  return proxyToBackend(
    req,
    `/api/master/users/${encodeURIComponent(userId)}/reset-password`,
    { method: "PATCH" }
  );
}

