import { NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { isAdminSession, readPasskeys, signChallenge } from "@/lib/admin-passkeys";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) {
    return NextResponse.json({ error: "Verify your admin PIN before registering a passkey." }, { status: 401 });
  }
  try {
    const rpID = new URL(request.url).hostname;
    const { credentials } = await readPasskeys();
    const options = await generateRegistrationOptions({
      rpName: "Athletic Dept Admin",
      rpID,
      userID: new Uint8Array(Buffer.from("athletic-dept-admin")),
      userName: "athletic-dept-admin",
      userDisplayName: "Athletic Dept Admin",
      attestationType: "none",
      excludeCredentials: credentials.map(item => ({ id: item.id, transports: item.transports })),
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        residentKey: "preferred",
        userVerification: "required",
      },
      supportedAlgorithmIDs: [-7, -257],
    });
    const signature = signChallenge("register", options.challenge);
    const jar = await cookies();
    jar.set("ad_webauthn_register", `${options.challenge}.${signature}`, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 300,
    });
    return NextResponse.json(options, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to start passkey registration" }, { status: 503 });
  }
}
