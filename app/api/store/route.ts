import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-passkeys";

export const dynamic = "force-dynamic";
const ownerRepo = () => process.env.GITHUB_REPOSITORY || "khizarusestate/ladiesgarments";
const filePath = "data/store.json";
async function githubRequest(method: string, body?: unknown) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Missing GITHUB_TOKEN environment variable");
  const response = await fetch(`https://api.github.com/repos/${ownerRepo()}/contents/${filePath}`, {
    method, cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "GitHub CMS request failed");
  return result;
}
export async function GET() {
  try {
    const file = await githubRequest("GET");
    const encoded = String(file.content || "").replace(/\n/g, "");
    const store = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    return NextResponse.json(store, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load store data" }, { status: 503 });
  }
}
export async function PUT(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) {
    return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  }
  try {
    const store = await request.json();
    if (!store || !Array.isArray(store.products) || !Array.isArray(store.orders) || !Array.isArray(store.coupons) || !store.settings) {
      return NextResponse.json({ error: "Invalid store data" }, { status: 400 });
    }
    const current = await githubRequest("GET");
    const content = Buffer.from(JSON.stringify(store, null, 2), "utf8").toString("base64");
    await githubRequest("PUT", { message: "Update Athletic Dept store data", content, sha: current.sha });
    return NextResponse.json({ ok: true, message: "Store data saved to GitHub" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save store data" }, { status: 503 });
  }
}
