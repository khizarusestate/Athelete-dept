"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Search, ShoppingBag,
  Menu, X, Instagram, MoveUpRight, ShieldCheck, Truck, RefreshCw,
} from "lucide-react";

const categories = [
  { number: "01", name: "CRICKET", sub: "Own the crease.", count: "120+ PRODUCTS", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=90" },
  { number: "02", name: "FOOTBALL", sub: "Make your moment.", count: "86+ PRODUCTS", image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=90" },
  { number: "03", name: "HOCKEY", sub: "Play beyond limits.", count: "64+ PRODUCTS", image: "https://images.unsplash.com/photo-1580748141549-71748dbe0b3d?auto=format&fit=crop&w=1200&q=90" },
];

const products = [
  { tag: "BEST SELLER", name: "PRO SERIES BAT", category: "CRICKET / ENGLISH WILLOW", price: "Rs. 28,500", old: "Rs. 32,000", image: "https://images.unsplash.com/photo-1624880357913-a8539238245b?auto=format&fit=crop&w=900&q=85" },
  { tag: "NEW ARRIVAL", name: "ELITE MATCH BALL", category: "FOOTBALL / SIZE 5", price: "Rs. 8,900", old: "", image: "https://images.unsplash.com/photo-1614632537423-1e6c2e7e0cc3?auto=format&fit=crop&w=900&q=85" },
  { tag: "ATHLETE PICK", name: "CARBON EDGE STICK", category: "HOCKEY / 90% CARBON", price: "Rs. 19,500", old: "", image: "https://images.unsplash.com/photo-1580748141549-71748dbe0b3d?auto=format&fit=crop&w=900&q=85" },
  { tag: "LIMITED DROP", name: "PRO GRIP GLOVES", category: "CRICKET / BATTING", price: "Rs. 4,200", old: "Rs. 4,800", image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=85" },
];

const Letters = ({ text, start }: { text: string; start: number }) => (
  <>
    {text.split("").map((c, i) => (
      <span className="ch" key={i} style={{ animationDelay: `${start + i * 0.045}s`, "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</span>
    ))}
  </>
);

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const onHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--px", String(x - 0.5));
    el.style.setProperty("--py", String(y - 0.5));
  };
  const magnet = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const b = e.currentTarget;
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
  };
  const unmagnet = (e: React.MouseEvent<HTMLAnchorElement>) => { e.currentTarget.style.transform = ""; };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main>
      <header className={`lux-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}>
        <button className="lux-icon-btn lux-menu-btn" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
        <nav className={menuOpen ? "lux-nav lux-nav-open" : "lux-nav"} aria-label="Primary">
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop all</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Sports</a>
          <a href="#featured" onClick={() => setMenuOpen(false)}>New arrivals</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our standard</a>
        </nav>
        <a className="lux-brand" href="#" aria-label="Athletic Dept. home"><span className="lux-brand-name">Athletic Dept<span className="lux-dot">.</span></span></a>
        <div className="lux-actions">
          <button className="lux-icon-btn lux-search" aria-label="Search"><Search size={19} strokeWidth={1.5}/></button>
          <button className="lux-icon-btn" aria-label="Shopping bag"><ShoppingBag size={19} strokeWidth={1.5}/><span>Bag ({cartCount})</span></button>
        </div>
      </header>

      <section className="lux-hero" ref={heroRef} onMouseMove={onHeroMove}>
        <div className="lux-hero-parallax"><div className="lux-hero-image" /></div>
        <div className="lux-hero-shade" />
        <div className="lux-orb lux-orb-a" />
        <div className="lux-orb lux-orb-b" />
        <div className="lux-hero-glow" />
        <div className="lux-grain" />
        <div className="lux-hero-frame" />
        <div className="lux-hero-content">
          <h1 aria-label="Play without limits.">
            <span className="reveal-line" aria-hidden="true"><Letters text="Play without" start={0.5} /></span>
            <span className="reveal-line line-outline" aria-hidden="true"><Letters text="limits." start={1.15} /></span>
          </h1>
          <div className="lux-hero-actions lux-fade" style={{ animationDelay: "1.6s" }}>
            <a className="lux-btn lux-btn-primary" href="#categories" onMouseMove={magnet} onMouseLeave={unmagnet}>Shop equipment</a>
            <a className="lux-btn lux-btn-ghost" href="#featured" onMouseMove={magnet} onMouseLeave={unmagnet}>Explore</a>
          </div>
        </div>
        <div className="lux-hero-bar lux-fade" style={{ animationDelay: "2s" }}>
          <a className="lux-scroll" href="#categories" aria-label="Scroll to categories"><span>Scroll</span><i/></a>
        </div>
      </section>

      <section className="lux-ticker" aria-label="Brand values"><div className="lux-ticker-track">{Array.from({length: 4}).map((_, i) => <span key={i}>Play <b>✦</b> <em>Perform</em> <b>✦</b> Repeat <b>✦</b> <em>No shortcuts</em> <b>✦</b></span>)}</div></section>

      <section className="category-section section-pad" id="categories">
        <div className="section-heading"><div><p className="eyebrow dark-eyebrow">01 / FIND YOUR GAME</p><h2>YOUR SPORT.<br/><em>YOUR TERRITORY.</em></h2></div><p className="section-intro">Different disciplines. One standard.<br/>Find the equipment that moves you forward.</p></div>
        <div className="category-grid">{categories.map((item) => <a href="#shop" className="category-card" key={item.name}>
          <img src={item.image} alt={item.name + " equipment"} />
          <div className="category-overlay"/>
          <div className="category-top"><span>{item.number} / SPORT</span><ArrowUpRight size={21}/></div>
          <div className="category-info"><span>{item.count}</span><h3>{item.name}</h3><p>{item.sub}</p></div>
        </a>)}</div>
      </section>

      <section className="featured-section section-pad" id="featured">
        <div className="section-heading featured-heading"><div><p className="eyebrow dark-eyebrow">02 / THE SHORTLIST</p><h2>THE <em>GOOD</em><br/>STUFF.</h2></div><a className="text-link" href="#shop">VIEW ALL EQUIPMENT <ArrowUpRight size={17}/></a></div>
        <div className="product-grid">{products.map((product, i) => <article className="product-card" key={product.name}>
          <div className="product-image"><img src={product.image} alt={product.name}/><span className="product-tag">{product.tag}</span><button className="quick-add" aria-label={"Add " + product.name + " to bag"}><ArrowUpRight size={20}/></button></div>
          <div className="product-meta"><span>{product.category}</span><span>0{i+1}</span></div>
          <h3>{product.name}</h3><div className="product-price"><strong>{product.price}</strong>{product.old && <del>{product.old}</del>}</div>
        </article>)}</div>
      </section>

      <section className="manifesto" id="story">
        <div className="manifesto-image"><img src="https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1400&q=90" alt="Athlete training on the field"/></div>
        <div className="manifesto-content"><p className="eyebrow"><span className="eyebrow-line"/> OUR STANDARD / 001</p><h2>NOT JUST<br/>EQUIPMENT.<br/><em>AN EDGE.</em></h2><p className="manifesto-copy">The difference between showing up and showing what you're made of? The details. We bring together performance-first gear for athletes who take their game personally.</p><a className="manifesto-link" href="#shop">THE ATHLETIC STANDARD <MoveUpRight size={18}/></a><span className="manifesto-stamp">A / D<br/>EST. 24</span></div>
      </section>

      <section className="perks section-pad">
        <div className="perk"><Truck size={22}/><div><strong>DELIVERY THAT DELIVERS</strong><span>Fast, reliable shipping nationwide.</span></div></div>
        <div className="perk"><ShieldCheck size={22}/><div><strong>QUALITY. NO COMPROMISE.</strong><span>Gear selected to perform.</span></div></div>
        <div className="perk"><RefreshCw size={22}/><div><strong>STRAIGHT-UP SUPPORT</strong><span>Easy returns. Real people.</span></div></div>
      </section>

      <section className="newsletter"><div><p className="eyebrow">THE ATHLETE'S INNER CIRCLE</p><h2>STAY IN <em>THE GAME.</em></h2><p>New drops, training notes and gear worth knowing.</p></div><form className="newsletter-form" onSubmit={(e) => e.preventDefault()}><input type="email" placeholder="YOUR EMAIL ADDRESS" aria-label="Your email address" required/><button type="submit" aria-label="Subscribe"><ArrowRight/></button></form></section>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark">A<span>.</span></span><span className="brand-name">ATHLETIC<br/>DEPT<span className="brand-period">®</span></span></a><span className="footer-note">EQUIPMENT FOR THE OBSESSED.</span><div className="footer-links"><a href="#categories">SHOP</a><a href="#story">OUR STORY</a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={17}/></a></div><span className="copyright">© 2026 ATHLETIC DEPT.</span></footer>
    </main>
  );
}