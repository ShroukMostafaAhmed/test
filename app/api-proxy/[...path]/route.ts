import { NextRequest, NextResponse } from "next/server";

const BACKEND = "https://shareholderdev.runasp.net/api";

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
  const path   = (params.path ?? []).join("/");
  const search = req.nextUrl.search ?? "";
  const url    = `${BACKEND}/${path}${search}`;

  const method      = req.method;
  const contentType = req.headers.get("content-type") ?? "";
  const isMultipart = contentType.includes("multipart/form-data");
  const hasBody     = method !== "GET" && method !== "HEAD" && method !== "DELETE";

  // Forward headers — شيل host وcontent-length
  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "host" || lower === "content-length") return;
    // لو multipart — شيل content-type عشان fetch يحطها هو مع الـ boundary الصح
    if (isMultipart && lower === "content-type") return;
    headers[key] = value;
  });

  let body: BodyInit | undefined;

  if (hasBody) {
    if (isMultipart) {
      // FormData — نمررها كـ arrayBuffer عشان متتخربش
      try {
        body = await req.arrayBuffer();
        // إعادة الـ content-type مع الـ boundary من الـ original request
        headers["content-type"] = contentType;
      } catch { body = undefined; }
    } else {
      try {
        body = await req.text();
      } catch { body = undefined; }
    }
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body,
      // @ts-expect-error duplex required for streaming body
      duplex: "half",
    });

    // لو response فيها content-type binary — نرجعها كـ arrayBuffer
    const resContentType = res.headers.get("Content-Type") ?? "";
    if (
      resContentType.includes("application/octet-stream") ||
      resContentType.includes("application/pdf") ||
      resContentType.includes("application/zip") ||
      resContentType.includes("application/vnd")
    ) {
      const buffer = await res.arrayBuffer();
      return new NextResponse(buffer, {
        status: res.status,
        headers: {
          "Content-Type": resContentType,
          "Content-Disposition": res.headers.get("Content-Disposition") ?? "",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    const resText = await res.text();
    return new NextResponse(resText || null, {
      status: res.status,
      headers: {
        "Content-Type": resContentType || "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
