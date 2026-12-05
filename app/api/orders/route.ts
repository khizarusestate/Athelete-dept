import { NextResponse } from "next/server";
import { createHash, randomBytes, randomUUID } from "crypto";
import { isAdminSession } from "@/lib/admin-passkeys";
import { readOrders, writeOrders, type StoreOrder } from "@/lib/order-storage";
import { findCoupon, type Coupon } from "@/lib/coupons";
import { notifyAdminsOfOrder } from "@/lib/push-notifications";

export const dynamic="force-dynamic";
const repoName=()=>process.env.GITHUB_REPOSITORY||"khizarusestate/ladiesgarments";
async function readStore() {
  const token=process.env.GITHUB_TOKEN;
  if(!token) throw new Error("Missing GITHUB_TOKEN environment variable");
  const response=await fetch(`https://api.github.com/repos/${repoName()}/contents/data/store.json`,{cache:"no-store",headers:{Authorization:`Bearer ${token}`,Accept:"application/vnd.github+json"}});
  const file=await response.json();
  if(!response.ok) throw new Error(file.message||"Unable to read product catalogue");
  return JSON.parse(Buffer.from(String(file.content||"").replace(/\n/g,""),"base64").toString("utf8"));
}
export async function GET(request:Request) {
  if(!isAdminSession(request.headers.get("cookie")||"")) return NextResponse.json({error:"Admin session required"},{status:401});
  try { const {orders}=await readOrders(); return NextResponse.json({orders},{headers:{"Cache-Control":"no-store"}}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to load orders"},{status:503}); }
}
export async function POST(request:Request) {
  try {
    const body=await request.json();
    if(typeof body.website==="string"&&body.website.trim()) return NextResponse.json({error:"Unable to process this order."},{status:400});
    const customer=String(body.customer||"").trim();
    const phone=String(body.phone||"").trim();
    const city=String(body.city||"").trim();
    const address=String(body.address||"").trim();
    const email=String(body.email||"").trim();
    if(customer.length<2||phone.length<7||phone.length>20||city.length<2||address.length<8||address.length>500)
      return NextResponse.json({error:"Please provide valid name, phone, city and complete delivery address."},{status:400});
    if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({error:"Please enter a valid email address."},{status:400});
    if(!Array.isArray(body.items)||body.items.length<1||body.items.length>30) return NextResponse.json({error:"Your cart is empty or contains too many products."},{status:400});
    const [store,stored]=await Promise.all([readStore(),readOrders()]);
    const items:StoreOrder["items"]=[];
    for(const line of body.items) {
      const slug=String(line.slug||"");
      const quantity=Number(line.quantity);
      const product=store.products.find((p:{slug:string;status:string;stock:number;price:number;name:string;image:string})=>p.slug===slug&&p.status==="Active");
      const reserved=stored.orders.filter(o=>o.status!=="Cancelled").reduce((sum,o)=>sum+o.items.filter(i=>i.slug===slug).reduce((n,i)=>n+i.quantity,0),0);
      const available=(product?.stock||0)-reserved;
      if(!product||!Number.isInteger(quantity)||quantity<1||quantity>20||available<quantity)
        return NextResponse.json({error:"A product in your cart is unavailable or has insufficient stock. Please refresh your cart."},{status:409});
      if(items.some(item=>item.slug===slug)) return NextResponse.json({error:"Duplicate cart items detected. Please refresh your cart."},{status:400});
      items.push({slug:product.slug,name:product.name,image:product.image,price:product.price,quantity});
    }
    const subtotal=items.reduce((sum,item)=>sum+item.price*item.quantity,0);
    const couponCode=typeof body.couponCode==="string"?body.couponCode.trim():"";
    const applied=couponCode?findCoupon((Array.isArray(store.coupons)?store.coupons:[]) as Coupon[],couponCode,subtotal):null;
    if(couponCode&&!applied) return NextResponse.json({error:"This coupon is invalid, expired or does not meet the minimum order value."},{status:400});
    const discount=applied?.discount||0;
    const freeShipping=Number(store.settings.freeShipping||0);
    const shipping=freeShipping>0&&subtotal-discount>=freeShipping?0:Number(store.settings.shipping||0);
    const trackingToken=randomBytes(32).toString("hex");
    const order:StoreOrder={id:"AD-"+randomUUID().replaceAll("-","").slice(0,12).toUpperCase(),trackingTokenHash:createHash("sha256").update(trackingToken).digest("hex"),customer,phone,email:email||undefined,city,address,date:new Date().toISOString(),amount:subtotal-discount+shipping,shipping,discount,couponCode:applied?.coupon.code,status:"Pending",payment:"COD",items};
    await writeOrders([order,...stored.orders],stored.sha);
    try { await notifyAdminsOfOrder({ id: order.id, customer: order.customer, amount: order.amount }); }
    catch (pushError) { console.error("Admin push notification failed:", pushError); }
    return NextResponse.json({ok:true,orderId:order.id,total:order.amount,trackingToken},{status:201});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to place order"},{status:503}); }
}
