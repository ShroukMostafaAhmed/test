import { NextRequest, NextResponse } from "next/server";

const BACKEND = "https://contributorapi.runasp.net/api";

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}
export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, await params);
}

async function proxyRequest(req: NextRequest, params: { path: string[] }) {
  const path = (params.path ?? []).join("/");
  const search = req.nextUrl.search ?? "";
  const url = `${BACKEND}/${path}${search}`;

  // Forward all headers except host
  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "host") {
      headers[key] = value;
    }
  });

  const method = req.method;
  const hasBody = method !== "GET" && method !== "HEAD" && method !== "DELETE";

  let body: BodyInit | undefined;
  if (hasBody) {
    try {
      body = await req.text();
    } catch { body = undefined; }
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body,
      // @ts-expect-error Next.js edge runtime
      duplex: "half",
    });

    const resText = await res.text();

    return new NextResponse(resText || null, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("Content-Type") ?? "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
