"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {ArrowLeft,ArrowRight,Minus,Plus,ShoppingBag,Trash2} from "lucide-react";
import {readCart,writeCart,type CartLine} from "@/lib/cart";
import {formatPrice} from "@/app/lib/products";
export default function CartPage(){
 const [items,setItems]=useState<CartLine[]>([]);
 useEffect(()=>{setItems(readCart());},[]);
 const subtotal=useMemo(()=>items.reduce((s,x)=>s+x.price*x.quantity,0),[items]);
 const update=(next:CartLine[])=>{setItems(next);writeCart(next);};
 return <main className="shop-shell">
  <header className="shop-header"><Link href="/" className="shop-brand"><b>ATHLETIC</b><b>DEPT.</b></Link><span>SHOPPING BAG</span><Link href="/#shortlist">CONTINUE SHOPPING</Link></header>
  <section className="shop-content"><div className="shop-kicker">YOUR SELECTION / 01</div><h1 className="serif">Shopping <em>bag.</em></h1>
   {items.length===0?<div className="shop-empty"><ShoppingBag size={34}/><h2>Your bag is waiting.</h2><p>Find the equipment that moves your game forward.</p><Link className="shop-primary" href="/#shortlist">Explore equipment <ArrowRight size={17}/></Link></div>:
   <div className="cart-layout"><div className="cart-lines">{items.map(item=><article className="cart-line" key={item.slug}><img src={item.image} alt={item.name}/><div className="cart-line-info"><small>ATHLETIC DEPT. / EQUIPMENT</small><h2>{item.name}</h2><b>{formatPrice(item.price)}</b><div className="cart-qty"><button aria-label="Decrease quantity" onClick={()=>update(items.map(x=>x.slug===item.slug?{...x,quantity:Math.max(1,x.quantity-1)}:x))}><Minus size={14}/></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={()=>update(items.map(x=>x.slug===item.slug?{...x,quantity:Math.min(20,x.quantity+1)}:x))}><Plus size={14}/></button><button className="cart-remove" onClick={()=>update(items.filter(x=>x.slug!==item.slug))}><Trash2 size={14}/> Remove</button></div></div><strong>{formatPrice(item.price*item.quantity)}</strong></article>)}</div>
   <aside className="cart-summary"><span>ORDER SUMMARY</span><div><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div><p>Shipping is calculated at checkout.</p><Link className="shop-primary" href="/checkout">Proceed to checkout <ArrowRight size={17}/></Link><small>Secure guest checkout · No account required</small></aside></div>}
  </section><footer className="shop-footer"><Link href="/"><ArrowLeft size={15}/> ATHLETIC DEPT.</Link><span>PLAY WITHOUT LIMITS.</span></footer>
 </main>;
}
