import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:4000";

export async function proxyToBackend(
  req: NextRequest,
  endpointPath: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: any;
    searchParams?: URLSearchParams;
  } = {}
) {
  const method = options.method || (req.method as any) || "GET";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    headers["Authorization"] = authHeader;
  }

  let url = `${BACKEND_BASE_URL}${endpointPath}`;
  if (options.searchParams && options.searchParams.toString()) {
    url += `?${options.searchParams.toString()}`;
  } else {
    const incomingQuery = req.nextUrl.search;
    if (incomingQuery) {
      url += incomingQuery;
    }
  }

  const fetchInit: RequestInit = {
    method,
    headers,
    cache: "no-store",
  };

  if (method !== "GET" && method !== "HEAD") {
    if (options.body !== undefined) {
      fetchInit.body = typeof options.body === "string" ? options.body : JSON.stringify(options.body);
    } else {
      const rawBody = await req.text().catch(() => "");
      if (rawBody) {
        fetchInit.body = rawBody;
      }
    }
  }

  try {
    const res = await fetch(url, fetchInit);
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to connect to backend server";
    console.error(`Proxy error connecting to ${url}:`, msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 502 }
    );
  }
}

