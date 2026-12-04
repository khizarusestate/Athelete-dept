import { createHmac, timingSafeEqual } from "crypto";
import type { WebAuthnCredential } from "@simplewebauthn/server";

export type StoredPasskey = {
  id: string;
  publicKey: string;
  counter: number;
  transports?: ("ble" | "cable" | "hybrid" | "internal" | "nfc" | "smart-card" | "usb")[];
  deviceType: string;
  backedUp: boolean;
  createdAt: string;
};

const repo = () => process.env.GITHUB_REPOSITORY || "khizarusestate/ladiesgarments";
const path = "data/admin-passkeys.json";

async function github(method: "GET" | "PUT", body?: unknown) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Missing GITHUB_TOKEN environment variable");
  const response = await fetch(`https://api.github.com/repos/${repo()}/contents/${path}`, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Unable to access passkey storage");
  return result;
}

export async function readPasskeys(): Promise<{ credentials: StoredPasskey[]; sha: string }> {
  try {
    const file = await github("GET");
    const content = Buffer.from(String(file.content || "").replace(/\n/g, ""), "base64").toString("utf8");
    const parsed = JSON.parse(content);
    return { credentials: Array.isArray(parsed.credentials) ? parsed.credentials : [], sha: file.sha };
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes("not found")) {
      return { credentials: [], sha: "" };
    }
    throw error;
  }
}

export async function writePasskeys(credentials: StoredPasskey[], sha: string) {
  const content = Buffer.from(JSON.stringify({ credentials }, null, 2), "utf8").toString("base64");
  await github("PUT", {
    message: "Update Athletic Dept admin passkeys",
    content,
    ...(sha ? { sha } : {}),
  });
}

export function asWebAuthnCredential(item: StoredPasskey): WebAuthnCredential {
  return {
    id: item.id,
    publicKey: Buffer.from(item.publicKey, "base64url"),
    counter: item.counter,
    transports: item.transports,
  };
}

export function signChallenge(purpose: "register" | "login", challenge: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Missing ADMIN_SESSION_SECRET environment variable");
  return createHmac("sha256", secret).update(`webauthn:${purpose}:${challenge}`).digest("hex");
}

export function verifyChallengeCookie(value: string | undefined, purpose: "register" | "login") {
  if (!value) return null;
  const [challenge, signature] = value.split(".");
  if (!challenge || !signature) return null;
  const expected = Buffer.from(signChallenge(purpose, challenge));
  const supplied = Buffer.from(signature);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return challenge;
}

export function createAdminSession() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("Missing ADMIN_SESSION_SECRET environment variable");
  const issuedAt = Date.now().toString();
  const signature = createHmac("sha256", secret).update(`athletic-dept-admin-v1:${issuedAt}`).digest("hex");
  return `${issuedAt}.${signature}`;
}

export function isAdminSession(cookieHeader: string) {
  const match = cookieHeader.match(/(?:^|;\\s*)ad_admin_session=(\\d+)\\.([a-f0-9]+)/);
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!match || !secret) return false;
  const issuedAt = Number(match[1]);
  const age = Date.now() - issuedAt;
  if (!Number.isFinite(issuedAt) || age < 0 || age > 8 * 60 * 60 * 1000) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`athletic-dept-admin-v1:${match[1]}`).digest("hex"));
  const supplied = Buffer.from(match[2]);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function getRp(request: Request) {
  const url = new URL(request.url);
  return { rpID: url.hostname, origin: request.headers.get("origin") || url.origin };
}
