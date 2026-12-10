import { NextRequest, NextResponse } from "next/server";
import { proxyToBackend } from "@/lib/backendProxy";

export const dynamic = "force-dynamic";

async function handleProxy(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
) {
  const { slug } = await context.params;
  const segments = Array.isArray(slug) ? slug : [];
  if (
    segments.length === 0 ||
    segments.some((s) => !s || s === "." || s === ".." || s.includes(".."))
  ) {
    return NextResponse.json(
      { success: false, error: "Invalid examination endpoint path." },
      { status: 400 }
    );
  }

  return proxyToBackend(req, `/api/examinations/${segments.join("/")}`, { method });
}

export function GET(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return handleProxy(req, context, "GET");
}

export function POST(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return handleProxy(req, context, "POST");
}

export function PUT(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return handleProxy(req, context, "PUT");
}

export function PATCH(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return handleProxy(req, context, "PATCH");
}

export function DELETE(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return handleProxy(req, context, "DELETE");
}

