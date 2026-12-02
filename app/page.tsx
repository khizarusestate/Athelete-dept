"use client";

import { useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Search, ShoppingBag,
  Menu, X, Instagram, MoveUpRight, ShieldCheck, Truck, RefreshCw,
} from "lucide-react";

const categories = [
  {
    number: "01", name: "CRICKET", sub: "Own the crease.", count: "120+ PRODUCTS",
    image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=90",
    className: "cricket",
  },
  {
    number: "02", name: "FOOTBALL", sub: "Make your moment.", count: "86+ PRODUCTS",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=90",
    className: "football",
  },
  {
    number: "03", name: "HOCKEY", sub: "Play beyond limits.", count: "64+ PRODUCTS",
    image: "https://images.unsplash.com/photo-1580748141549-71748dbe0b3d?auto=format&fit=crop&w=1200&q=90",
    className: "hockey",
  },
];

const products = [
  { tag: "BEST SELLER", name: "PRO SERIES BAT", category: "CRICKET / ENGLISH WILLOW", price: "Rs. 28,500", old: "Rs. 32,000", image: "https://images.unsplash.com/photo-1624880357913-a8539238245b?auto=format&fit=crop&w=900&q=85" },
  { tag: "NEW ARRIVAL", name: "ELITE MATCH BALL", category: "FOOTBALL / SIZE 5", price: "Rs. 8,900", old: "", image: "https://images.unsplash.com/photo-1614632537423-1e6c2e7e0cc3?auto=format&fit=crop&w=900&q=85" },
  { tag: "ATHLETE PICK", name: "CARBON EDGE STICK", category: "HOCKEY / 90% CARBON", price: "Rs. 19,500", old: "", image: "https://images.unsplash.com/photo-1580748141549-71748dbe0b3d?auto=format&fit=crop&w=900&q=85" },
  { tag: "LIMITED DROP", name: "PRO GRIP GLOVES", category: "CRICKET / BATTING", price: "Rs. 4,200", old: "Rs. 4,800", image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=85" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount] = useState(0);

  return (
    <main>
      <div className="announcement">BUILT FOR THE GAME. MADE FOR THE NEXT. <span>FREE DELIVERY ON ORDERS OVER RS. 10,000 ↗</span></div>
      <header className="header">
        <a className="brand" href="#"><span className="brand-mark">A<span>.</span></span><span className="brand-name">ATHLETIC<br/>DEPT<span className="brand-period">®</span></span></a>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#shop" onClick={() => setMenuOpen(false)}>SHOP ALL</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>SPORTS <span className="nav-chevron">⌄</span></a>
          <a href="#featured" onClick={() => setMenuOpen(false)}>NEW ARRIVALS</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>OUR STANDARD</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-button" aria-label="Search"><Search size={19}/></button>
          <button className="bag-button" aria-label="Shopping bag"><ShoppingBag size={19}/><span>BAG ({cartCount})</span></button>
          <button className="icon-button menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-topline"><span>PERFORMANCE EQUIPMENT / EST. 2024</span><span>31° 31' N — 74° 21' E</span></div>
        <div className="hero-content">
          <p className="eyebrow"><span className="eyebrow-line"/> THE GAME DOESN'T WAIT.</p>
          <h1>PLAY<br/><em>WITHOUT</em><br/>LIMITS<span className="hero-dot">.</span></h1>
          <div className="hero-bottom">
            <p>Gear that keeps up with your ambition.<br/>Every detail. Every match. Every moment.</p>
            <a className="round-link" href="#categories"><span>EXPLORE<br/>THE STORE</span><ArrowDownRight size={22}/></a>
          </div>
        </div>
        <div className="hero-index"><span>01</span><i/><span>03</span></div>
        <div className="hero-caption">ENGINEERED FOR THE OBSESSED — VOL. 01</div>
      </section>

      <section className="ticker" aria-label="Brand values"><div className="ticker-track">{Array.from({length: 4}).map((_, i) => <span key={i}>BUILT TO PERFORM <b>✳</b> NO SHORTCUTS <b>✳</b> PLAY YOUR WAY <b>✳</b> MADE FOR THE GAME <b>✳</b></span>)}</div></section>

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