import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-passkeys";
import { removePushSubscription, savePushSubscription } from "@/lib/push-notifications";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  try {
    const subscription = await request.json();
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth || !String(subscription.endpoint).startsWith("https://")) {
      return NextResponse.json({ error: "Invalid push subscription." }, { status: 400 });
    }
    await savePushSubscription(subscription);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to enable notifications." }, { status: 503 });
  }
}
export async function DELETE(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  try {
    const body = await request.json();
    if (typeof body.endpoint !== "string") return NextResponse.json({ error: "Invalid endpoint." }, { status: 400 });
    await removePushSubscription(body.endpoint);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to disable notifications." }, { status: 503 });
  }
}
