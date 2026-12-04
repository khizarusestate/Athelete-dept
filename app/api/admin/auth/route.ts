import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";

export const dynamic = "force-dynamic";
function signature() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Missing ADMIN_SESSION_SECRET environment variable");
  return createHmac("sha256", secret).update("athletic-dept-admin-v1").digest("hex");
}
export async function POST(request: Request) {
  try {
    const { pin } = await request.json();
    const expected = process.env.ADMIN_PIN;
    if (!expected) return NextResponse.json({ error: "Missing ADMIN_PIN environment variable" }, { status: 503 });
    const a = Buffer.from(String(pin || ""));
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Incorrect PIN" }, { status: 401 });
    const response = NextResponse.json({ ok: true });
    response.cookies.set("ad_admin_session", signature(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8 });
    return response;
  } catch {
    return NextResponse.json({ error: "Admin authentication is not configured" }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\\s*)ad_admin_session=([a-f0-9]+)/);
  if (!match || !process.env.ADMIN_SESSION_SECRET) return NextResponse.json({ authenticated: false }, { status: 401 });
  const expected = Buffer.from(signature());
  const supplied = Buffer.from(match[1]);
  const valid = supplied.length === expected.length && timingSafeEqual(supplied, expected);
  return NextResponse.json({ authenticated: valid }, { status: valid ? 200 : 401 });
}
