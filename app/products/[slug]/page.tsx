"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, ShieldCheck, Truck } from "lucide-react";
import { products as fallbackProducts, formatPrice } from "../../lib/products";
import { useEffect, useState } from "react";
import { addToCart } from "@/lib/cart";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [addedToBag, setAddedToBag] = useState(false);
  const [products, setProducts] = useState(fallbackProducts);
  useEffect(() => { fetch("/api/store", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(data => { if (data?.products) setProducts(data.products.filter((p: {status?:string}) => p.status !== "Draft")); }).catch(() => {}); }, []);
  const product = products.find((item) => item.slug === params.slug);

  if (!product) {
    return (
      <main className="pd-shell">
        <Link className="pd-back" href="/"> <ArrowLeft size={16} /> Back to home</Link>
        <div className="pd-missing"><span>404 / PRODUCT NOT FOUND</span><h1 className="serif">This gear is off the field.</h1><Link href="/">Explore equipment <ArrowUpRight size={16}/></Link></div>
      </main>
    );
  }

  return (
    <main className="pd-shell">
      <header className="pd-header">
        <Link className="pd-brand" href="/" aria-label="Athletic Dept home">
          <span className="pd-mark">A</span><span><b>ATHLETIC</b><b>DEPT</b></span>
        </Link>
        <div className="pd-header-actions"><Link className="pd-back" href="/cart">Shopping bag</Link><Link className="pd-back" href="/"><ArrowLeft size={16}/> Back to shop</Link></div>
      </header>

      <div className="pd-crumb"><Link href="/">Home</Link><span>/</span><span>{product.category}</span><span>/</span><span>{product.name}</span></div>

      <section className="pd-layout">
        <div className="pd-visual">
          <img src={product.image} alt={product.name} />
          <span className="pd-image-tag">{product.tag}</span>
          <span className="pd-image-index">ATHLETIC DEPT. / EQUIPMENT</span>
        </div>

        <div className="pd-info">
          <span className="pd-kicker">{product.category} EQUIPMENT / 0{products.indexOf(product) + 1}</span>
          <h1 className="serif">{product.name}</h1>
          <p className="pd-detail">{product.detail}</p>
          <div className="pd-price"><strong>{formatPrice(product.price)}</strong>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div>
          <div className="pd-stock">{product.inStock ? <><i/><span>In stock · Ready to ship</span></> : <><i className="out-stock"/><span>Currently unavailable</span></>}</div>
          <p className="pd-description">{product.description}</p>

          <div className="pd-actions">
            <button className="pd-add" type="button" disabled={!product.inStock} onClick={() => { addToCart({slug:product.slug,name:product.name,image:product.image,price:product.price}); setAddedToBag(true); window.setTimeout(() => setAddedToBag(false), 3500); }}>
              {product.inStock ? "Add to shopping bag" : "Currently unavailable"} <ArrowUpRight size={19}/>
            </button>
            <button className="pd-buy-now" type="button" disabled={!product.inStock} onClick={() => { sessionStorage.setItem("athletic-dept-buy-now", JSON.stringify({slug:product.slug,name:product.name,image:product.image,price:product.price,quantity:1})); router.push("/checkout?buyNow=1"); }}>Buy now <ArrowUpRight size={18}/></button>
            {addedToBag && <div className="pd-added-notice" role="status"><Check size={17}/><span><strong>Added to your bag</strong><small>{product.name} is ready for checkout.</small></span><Link href="/cart">View bag</Link></div>}
            <Link className="pd-continue" href="/cart">View shopping bag</Link>
          </div>

          <div className="pd-benefits">
            <span><Truck size={18}/> Delivery across Pakistan</span>
            <span><ShieldCheck size={18}/> Quality checked equipment</span>
            <span><Check size={18}/> Straightforward returns</span>
          </div>

          <div className="pd-specs">
            <h2>Product details</h2>
            {product.specs.map((spec) => <div className="pd-spec" key={spec.label}><span>{spec.label}</span><strong>{spec.value}</strong></div>)}
          </div>
        </div>
      </section>

      <section className="pd-more">
        <div><span className="pd-kicker">KEEP YOUR GAME MOVING</span><h2 className="serif">More from the <em>department.</em></h2></div>
        <Link href="/#shortlist">Explore all equipment <ArrowUpRight size={17}/></Link>
      </section>
      <div className="pd-related">
        {products.filter((item) => item.slug !== product.slug).slice(0, 3).map((item) => (
          <Link href={`/products/${item.slug}`} className="pd-related-card" key={item.slug}>
            <img src={item.image} alt={item.name}/>
            <span>{item.category}</span><strong>{item.name}</strong><b>{formatPrice(item.price)}</b>
          </Link>
        ))}
      </div>
      <footer className="pd-footer"><Link href="/">ATHLETIC DEPT.</Link><span>PLAY WITHOUT LIMITS.</span><Link href="/#top">Back to top ↑</Link></footer>
    </main>
  );
}
