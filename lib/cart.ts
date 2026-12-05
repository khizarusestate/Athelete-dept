export type CartLine = { slug:string; name:string; image:string; price:number; quantity:number };
const KEY="athletic-dept-cart";
export function readCart():CartLine[] {
  if(typeof window==="undefined") return [];
  try { const value=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(value)?value.filter((x)=>x&&typeof x.slug==="string"&&Number.isInteger(x.quantity)&&x.quantity>0):[]; } catch { return []; }
}
export function writeCart(items:CartLine[]) {
  if(typeof window==="undefined") return;
  localStorage.setItem(KEY,JSON.stringify(items));
  window.dispatchEvent(new Event("athletic-cart-updated"));
}
export function addToCart(item:Omit<CartLine,"quantity">,quantity=1) {
  const cart=readCart();
  const existing=cart.find(x=>x.slug===item.slug);
  if(existing) existing.quantity=Math.min(20,existing.quantity+quantity);
  else cart.push({...item,quantity:Math.min(20,quantity)});
  writeCart(cart);
}
