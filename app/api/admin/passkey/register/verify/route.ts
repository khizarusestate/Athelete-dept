import { NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { cookies } from "next/headers";
import { isAdminSession, readPasskeys, writePasskeys, verifyChallengeCookie } from "@/lib/admin-passkeys";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) {
    return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  }
  try {
    const jar = await cookies();
    const challenge = verifyChallengeCookie(jar.get("ad_webauthn_register")?.value, "register");
    if (!challenge) return NextResponse.json({ error: "Registration expired. Please try again." }, { status: 400 });
    const body = await request.json();
    const url = new URL(request.url);
    const expectedOrigin = request.headers.get("origin") || url.origin;
    const verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: challenge,
      expectedOrigin,
      expectedRPID: url.hostname,
      requireUserVerification: true,
    });
    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json({ error: "Passkey registration could not be verified." }, { status: 400 });
    }
    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    const existing = await readPasskeys();
    const next = existing.credentials.filter(item => item.id !== credential.id);
    next.push({
      id: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString("base64url"),
      counter: credential.counter,
      transports: credential.transports,
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
      createdAt: new Date().toISOString(),
    });
    await writePasskeys(next, existing.sha);
    jar.delete("ad_webauthn_register");
    return NextResponse.json({ verified: true, message: "This device is now registered." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Passkey registration failed" }, { status: 400 });
  }
}
