export type Coupon = { code:string; type:"percent"|"fixed"; value:number; active:boolean; minOrder?:number; expiresAt?:string };
export function calculateCoupon(coupon:Coupon, subtotal:number) {
  if(!coupon.active || !Number.isFinite(coupon.value) || coupon.value<=0) return 0;
  if(coupon.expiresAt && new Date(coupon.expiresAt).getTime()<Date.now()) return 0;
  if(subtotal<Number(coupon.minOrder||0)) return 0;
  const discount=coupon.type==="percent"?subtotal*Math.min(100,coupon.value)/100:Math.min(subtotal,coupon.value);
  return Math.max(0,Math.min(subtotal,Math.round(discount)));
}
export function findCoupon(coupons:Coupon[],code:string,subtotal:number) {
  const normalized=code.trim().toUpperCase();
  const coupon=coupons.find(item=>item.code.toUpperCase()===normalized);
  if(!coupon || calculateCoupon(coupon,subtotal)<=0) return null;
  return {coupon,discount:calculateCoupon(coupon,subtotal)};
}
