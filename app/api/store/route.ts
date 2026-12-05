import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-passkeys";
import { readOrders, writeOrders } from "@/lib/order-storage";

export const dynamic = "force-dynamic";
const ownerRepo = () => process.env.GITHUB_REPOSITORY || "khizarusestate/ladiesgarments";
const filePath = "data/store.json";

async function githubRequest(method: "GET" | "PUT", body?: unknown, sha?: string) {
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
export async function GET(request: Request) {
  try {
    const file = await githubRequest("GET");
    const encoded = String(file.content || "").replace(/\n/g, "");
    const store = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    const authenticated = isAdminSession(request.headers.get("cookie") || "");
    if (authenticated) {
      const { orders } = await readOrders();
      const reserved = new Map<string, number>();
      for (const order of orders) if (order.status !== "Cancelled") for (const item of order.items) reserved.set(item.slug, (reserved.get(item.slug) || 0) + item.quantity);
      const products = store.products.map((product: {slug:string;stock:number;inStock:boolean}) => {
        const availableStock = Math.max(0, Number(product.stock || 0) - (reserved.get(product.slug) || 0));
        return { ...product, availableStock, inStock: availableStock > 0 };
      });
      return NextResponse.json({ ...store, products, orders, coupons: Array.isArray(store.coupons) ? store.coupons : [] }, { headers: { "Cache-Control": "no-store, max-age=0" } });
    }
    const { orders } = await readOrders();
    const reserved = new Map<string, number>();
    for (const order of orders) if (order.status !== "Cancelled") for (const item of order.items) reserved.set(item.slug, (reserved.get(item.slug) || 0) + item.quantity);
    const products = store.products.map((product: {slug:string;stock:number;inStock:boolean}) => {
      const availableStock = Math.max(0, Number(product.stock || 0) - (reserved.get(product.slug) || 0));
      return { ...product, availableStock, inStock: availableStock > 0 };
    });
    return NextResponse.json({ ...store, products, orders: [], coupons: Array.isArray(store.coupons) ? store.coupons : [] }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load store data" }, { status: 503 });
  }
}
export async function PUT(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  try {
    const store = await request.json();
    if (!store || !Array.isArray(store.products) || !Array.isArray(store.orders) || !Array.isArray(store.coupons) || !store.settings) {
      return NextResponse.json({ error: "Invalid store data" }, { status: 400 });
    }
    const { sha } = await readOrders();
    await writeOrders(store.orders, sha);
    const publicStore = { products: store.products, coupons: store.coupons, settings: store.settings };
    const current = await githubRequest("GET");
    const content = Buffer.from(JSON.stringify(publicStore, null, 2), "utf8").toString("base64");
    await githubRequest("PUT", { message: "Update Athletic Dept catalogue and settings", content, sha: current.sha });
    return NextResponse.json({ ok: true, message: "Store data saved securely" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save store data" }, { status: 503 });
  }
}
