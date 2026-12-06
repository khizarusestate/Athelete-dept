import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

export type OrderItem = { slug: string; name: string; image: string; price: number; quantity: number };
export type StoreOrder = {
  id: string; trackingTokenHash?: string; customer: string; phone: string; email?: string; city: string; address: string;
  date: string; amount: number; shipping: number; discount?: number; couponCode?: string; status: "Pending"|"Processing"|"Shipped"|"Delivered"|"Cancelled";
  payment: "COD"; items: OrderItem[];
};

const repository = () => "khizarusestate/Athelete-dept";
const filePath = "data/orders.enc.json";
function encryptionKey() {
  const secret = process.env.ORDER_DATA_SECRET;
  if (!secret || secret.length < 32) throw new Error("Missing or invalid ORDER_DATA_SECRET. Add a random secret of at least 32 characters in Vercel Environment Variables, then redeploy.");
  return createHash("sha256").update(secret).digest();
}
async function github(method: "GET"|"PUT", body?: unknown, sha?: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Missing GITHUB_TOKEN environment variable");
  const response = await fetch(`https://api.github.com/repos/${repository()}/contents/${filePath}`, {
    method, cache:"no-store",
    headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},
    body:body ? JSON.stringify(body) : undefined
  });
  const result = await response.json();
  if (!response.ok) {
    if (method==="GET" && response.status===404) return null;
    throw new Error(result.message || "Encrypted order storage request failed");
  }
  return result;
}
export async function readOrders(): Promise<{orders:StoreOrder[];sha:string}> {
  const file=await github("GET");
  if (!file) return {orders:[],sha:""};
  const raw=Buffer.from(String(file.content||"").replace(/\\n/g,""),"base64").toString("utf8");
  const payload=JSON.parse(raw) as {iv:string;tag:string;data:string};
  const decipher=createDecipheriv("aes-256-gcm",encryptionKey(),Buffer.from(payload.iv,"base64"));
  decipher.setAuthTag(Buffer.from(payload.tag,"base64"));
  const clear=Buffer.concat([decipher.update(Buffer.from(payload.data,"base64")),decipher.final()]).toString("utf8");
  const parsed=JSON.parse(clear);
  return {orders:Array.isArray(parsed.orders)?parsed.orders:[],sha:String(file.sha||"")};
}
export async function writeOrders(orders:StoreOrder[],sha:string) {
  const iv=randomBytes(12);
  const cipher=createCipheriv("aes-256-gcm",encryptionKey(),iv);
  const encrypted=Buffer.concat([cipher.update(JSON.stringify({orders}),"utf8"),cipher.final()]);
  const payload={iv:iv.toString("base64"),tag:cipher.getAuthTag().toString("base64"),data:encrypted.toString("base64")};
  const content=Buffer.from(JSON.stringify(payload,null,2),"utf8").toString("base64");
  await github("PUT",{message:"Update encrypted Athletic Dept order records",content,...(sha?{sha}:{})});
}
