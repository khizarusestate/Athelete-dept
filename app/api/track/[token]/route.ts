import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { readOrders } from "@/lib/order-storage";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{token:string}>}) {
  try {
    const {token}=await params;
    if(!/^[a-f0-9]{64}$/i.test(token)) return NextResponse.json({error:"Invalid tracking link."},{status:400});
    const supplied=Buffer.from(createHash("sha256").update(token).digest("hex"),"hex");
    const {orders}=await readOrders();
    const order=orders.find(item=>{
      if(!item.trackingTokenHash) return false;
      const stored=Buffer.from(item.trackingTokenHash,"hex");
      return stored.length===supplied.length&&timingSafeEqual(stored,supplied);
    });
    if(!order) return NextResponse.json({error:"Order not found. Check your tracking link."},{status:404});
    return NextResponse.json({orderId:order.id,date:order.date,status:order.status,payment:order.payment,items:order.items.map(item=>({name:item.name,quantity:item.quantity})),amount:order.amount},{headers:{"Cache-Control":"no-store, max-age=0"}});
  } catch(error) {
    return NextResponse.json({error:error instanceof Error?error.message:"Unable to load order status."},{status:503});
  }
}
