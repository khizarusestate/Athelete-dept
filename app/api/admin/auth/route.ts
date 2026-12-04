import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createAdminSession, isAdminSession } from "@/lib/admin-passkeys";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const { pin } = await request.json();
    const expected = process.env.ADMIN_PIN;
    if (!expected) return NextResponse.json({ error: "Missing ADMIN_PIN environment variable" }, { status: 503 });
    const a = Buffer.from(String(pin || ""));
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Incorrect PIN" }, { status: 401 });
    const response = NextResponse.json({ ok: true });
    response.cookies.set("ad_admin_session", createAdminSession(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8 });
    return response;
  } catch {
    return NextResponse.json({ error: "Admin authentication is not configured" }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const valid = isAdminSession(request.headers.get("cookie") || "");
  return NextResponse.json({ authenticated: valid }, { status: valid ? 200 : 401 });
}
