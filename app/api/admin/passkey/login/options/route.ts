import { NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { readPasskeys, signChallenge } from "@/lib/admin-passkeys";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { credentials } = await readPasskeys();
    if (!credentials.length) {
      return NextResponse.json({ error: "No passkey is registered yet. Use your admin PIN and choose Register fingerprint." }, { status: 404 });
    }
    const rpID = new URL(request.url).hostname;
    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials: credentials.map(item => ({ id: item.id, transports: item.transports })),
      userVerification: "required",
    });
    const signature = signChallenge("login", options.challenge);
    const jar = await cookies();
    jar.set("ad_webauthn_login", `${options.challenge}.${signature}`, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 300,
    });
    return NextResponse.json(options, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to start passkey login" }, { status: 503 });
  }
}
