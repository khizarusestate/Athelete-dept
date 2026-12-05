import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import webpush, { type PushSubscription } from "web-push";

const repo = () => process.env.GITHUB_REPOSITORY || "khizarusestate/ladiesgarments";
const path = "data/push-subscriptions.enc.json";
type StoredSubscription = { endpoint: string; expirationTime: number | null; keys: { p256dh: string; auth: string } };
function key() {
  const secret = process.env.ORDER_DATA_SECRET;
  if (!secret || secret.length < 32) throw new Error("Missing or invalid ORDER_DATA_SECRET");
  return createHash("sha256").update(secret).digest();
}
async function github(method: "GET" | "PUT", body?: unknown) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Missing GITHUB_TOKEN");
  const response = await fetch(`https://api.github.com/repos/${repo()}/contents/${path}`, {
    method, cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) {
    if (method === "GET" && response.status === 404) return null;
    throw new Error(result.message || "Push subscription storage failed");
  }
  return result;
}
async function readSubscriptions(): Promise<{ subscriptions: StoredSubscription[]; sha: string }> {
  const file = await github("GET");
  if (!file) return { subscriptions: [], sha: "" };
  const payload = JSON.parse(Buffer.from(String(file.content || "").replace(/\\n/g, ""), "base64").toString("utf8"));
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(payload.iv, "base64"));
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
  const clear = Buffer.concat([decipher.update(Buffer.from(payload.data, "base64")), decipher.final()]).toString("utf8");
  const parsed = JSON.parse(clear);
  return { subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [], sha: String(file.sha || "") };
}
async function writeSubscriptions(subscriptions: StoredSubscription[], sha: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify({ subscriptions }), "utf8"), cipher.final()]);
  const content = Buffer.from(JSON.stringify({ iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: encrypted.toString("base64") }, null, 2), "utf8").toString("base64");
  await github("PUT", { message: "Update encrypted admin push subscriptions", content, ...(sha ? { sha } : {}) });
}
export function getVapidPublicKey() {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY || "";
}
function configure() {
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@athleticdept.store";
  const publicKey = getVapidPublicKey();
  const privateKey = process.env.VAPID_PRIVATE_KEY || "";
  if (!publicKey || !privateKey) throw new Error("Missing VAPID_PUBLIC_KEY or VAPID_PRIVATE_KEY");
  webpush.setVapidDetails(subject, publicKey, privateKey);
}
export async function savePushSubscription(subscription: PushSubscription) {
  const current = await readSubscriptions();
  const next = current.subscriptions.filter(item => item.endpoint !== subscription.endpoint);
  next.push(subscription as StoredSubscription);
  await writeSubscriptions(next, current.sha);
}
export async function removePushSubscription(endpoint: string) {
  const current = await readSubscriptions();
  await writeSubscriptions(current.subscriptions.filter(item => item.endpoint !== endpoint), current.sha);
}
export async function notifyAdminsOfOrder(order: { id: string; customer: string; amount: number }) {
  configure();
  const current = await readSubscriptions();
  const expired: string[] = [];
  await Promise.all(current.subscriptions.map(async subscription => {
    try {
      await webpush.sendNotification(subscription as PushSubscription, JSON.stringify({
        title: "New order received",
        body: `${order.customer} placed order ${order.id} · Rs. ${Number(order.amount).toLocaleString("en-PK")}`,
        url: "/admin",
        tag: order.id,
      }), { TTL: 60 * 60 });
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) expired.push(subscription.endpoint);
    }
  }));
  if (expired.length) await writeSubscriptions(current.subscriptions.filter(item => !expired.includes(item.endpoint)), current.sha);
}
