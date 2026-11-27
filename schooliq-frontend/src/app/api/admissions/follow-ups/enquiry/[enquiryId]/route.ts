import { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ enquiryId: string }> }
) {
  const { enquiryId } = await context.params;
  return proxyToBackend(req, `/api/admissions/follow-ups/enquiry/${enquiryId}`, {
    method: "GET",
  });
}

