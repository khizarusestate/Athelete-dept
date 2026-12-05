import { NextResponse } from "next/server";
import { findCoupon, type Coupon } from "@/lib/coupons";
const repository=()=>process.env.GITHUB_REPOSITORY||"khizarusestate/ladiesgarments";
export async function POST(request:Request) {
  try {
    const {code,subtotal}=await request.json();
    if(typeof code!=="string"||!code.trim()||!Number.isFinite(Number(subtotal))||Number(subtotal)<=0)
      return NextResponse.json({error:"Enter a valid coupon code and order subtotal."},{status:400});
    const token=process.env.GITHUB_TOKEN;
    if(!token) throw new Error("Missing GITHUB_TOKEN environment variable");
    const response=await fetch(\`https://api.github.com/repos/\${repository()}/contents/data/store.json\`,{cache:"no-store",headers:{Authorization:\`Bearer \${token}\`,Accept:"application/vnd.github+json"}});
    const file=await response.json();
    if(!response.ok) throw new Error(file.message||"Unable to validate coupon");
    const store=JSON.parse(Buffer.from(String(file.content||"").replace(/\n/g,""),"base64").toString("utf8"));
    const found=findCoupon((Array.isArray(store.coupons)?store.coupons:[]) as Coupon[],code,Number(subtotal));
    if(!found) return NextResponse.json({error:"This coupon is invalid, expired or does not meet the minimum order value."},{status:400});
    return NextResponse.json({ok:true,code:found.coupon.code,discount:found.discount});
  } catch(error) {
    return NextResponse.json({error:error instanceof Error?error.message:"Unable to validate coupon"},{status:503});
  }
}
