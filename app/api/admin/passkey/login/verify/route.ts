import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { cookies } from "next/headers";
import { asWebAuthnCredential, readPasskeys, verifyChallengeCookie, writePasskeys } from "@/lib/admin-passkeys";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const jar = await cookies();
    const challenge = verifyChallengeCookie(jar.get("ad_webauthn_login")?.value, "login");
    if (!challenge) return NextResponse.json({ error: "Login expired. Please try again." }, { status: 400 });
    const body = await request.json();
    const existing = await readPasskeys();
    const index = existing.credentials.findIndex(item => item.id === body.id);
    if (index < 0) return NextResponse.json({ error: "This passkey is not registered for the admin account." }, { status: 401 });
    const url = new URL(request.url);
    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: challenge,
      expectedOrigin: request.headers.get("origin") || url.origin,
      expectedRPID: url.hostname,
      credential: asWebAuthnCredential(existing.credentials[index]),
      requireUserVerification: true,
    });
    if (!verification.verified) return NextResponse.json({ error: "Biometric verification failed." }, { status: 401 });
    existing.credentials[index].counter = verification.authenticationInfo.newCounter;
    await writePasskeys(existing.credentials, existing.sha);
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret) return NextResponse.json({ error: "Admin session is not configured." }, { status: 503 });
    const token = createHmac("sha256", secret).update("athletic-dept-admin-v1").digest("hex");
    const response = NextResponse.json({ verified: true });
    response.cookies.set("ad_admin_session", token, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8,
    });
    response.cookies.set("ad_webauthn_login", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Biometric authentication failed" }, { status: 400 });
  }
}
