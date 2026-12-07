"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { products as fallbackProducts, formatPrice } from "./lib/products";

const u = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=88`;
const sports = [
  { n: "01", name: "Cricket", sub: "Own the crease.", img: u("1531415074968-036ba1b575da", 1200) },
  { n: "02", name: "Football", sub: "Make your moment.", img: u("1574629810360-7efbbe195018", 1200) },
  { n: "03", name: "Hockey", sub: "Play beyond limits.", img: "https://www.fih.hockey/static-assets/waf-images/64/79/75/1-1/TPqhUFHVv9.jpg?v=5.29&w=1024" },
];

const flames = [
  { l: "-6%", t: "3.2s", d: "0s", h: 1 }, { l: "9%", t: "4.1s", d: ".6s", h: .8 }, { l: "25%", t: "3.6s", d: "1.1s", h: 1 },
  { l: "42%", t: "4.4s", d: ".3s", h: .85 }, { l: "58%", t: "3.3s", d: "1.5s", h: 1 }, { l: "74%", t: "3.9s", d: ".9s", h: .8 }, { l: "88%", t: "3.5s", d: "1.9s", h: 1 },
];
const links = [{ n: "Sports", h: "#sports" }, { n: "Shortlist", h: "#shortlist" }, { n: "Standard", h: "#standard" }];
const d = (s: string) => ({ "--d": s }) as React.CSSProperties;

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve();
    };
    const timeout = window.setTimeout(finish, 8000);
    image.onload = finish;
    image.onerror = finish;
    image.src = src;
    if (image.complete) finish();
  });
}

export default function Home() {
  const [phase, setPhase] = useState<"intro" | "out" | "done">("intro");
  const [animationComplete, setAnimationComplete] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [storeProducts, setStoreProducts] = useState(fallbackProducts);const [catalogueQuery,setCatalogueQuery]=useState("");const [catalogueCategory,setCatalogueCategory]=useState("All");
  useEffect(() => {
    let cancelled = false;
    const loadStoreImages = async () => {
      let productsToPreload = fallbackProducts;
      const controller = new AbortController();
      const fetchTimeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch("/api/store", { cache: "no-store", signal: controller.signal });
        const data = response.ok ? await response.json() : null;
        if (Array.isArray(data?.products)) {
          productsToPreload = data.products.filter((p: { status?: string }) => p.status !== "Draft");
          if (!cancelled) setStoreProducts(productsToPreload);
        }
      } catch {
        // Keep the fallback catalogue and continue with its available images.
      } finally {
        window.clearTimeout(fetchTimeout);
      }

      const imageUrls = [
        ...sports.map((sport) => sport.img),
        "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=2400&q=92",
        "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1400&q=90",
        ...productsToPreload.map((product) => product.image),
      ].filter((url): url is string => typeof url === "string" && url.trim().length > 0);
      await Promise.all(imageUrls.map(preloadImage));
      if (!cancelled) setImagesReady(true);
    };
    void loadStoreImages();
    return () => { cancelled = true; };
  }, []);
  const availableCategories=Array.from(new Set(storeProducts.map(p=>p.category.trim()).filter(Boolean)));
  const visibleProducts=storeProducts.filter(p=>(p.name+" "+p.category+" "+p.detail).toLowerCase().includes(catalogueQuery.toLowerCase())&&(catalogueCategory==="All"||p.category===catalogueCategory));

  // Product cards arrive after the store API responds and are recreated by filters.
  // Observe newly rendered cards too, otherwise their data-r opacity stays at zero.
  useEffect(() => {
    const cards = document.querySelectorAll("#shortlist .card[data-r]:not(.in)");
    if (!cards.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [storeProducts, catalogueQuery, catalogueCategory]);
  const menuTapCount = useRef(0);
  const router = useRouter();

  const handleMenuTap = () => {
    menuTapCount.current += 1;
    if (menuTapCount.current >= 10) {
      menuTapCount.current = 0;
      setMenu(false);
      router.push("/admin-gate");
      return;
    }
    setMenu((open) => !open);
  };
  const hero = useRef<HTMLElement>(null);
  const fire = useRef<HTMLCanvasElement>(null);
  const ready = phase !== "intro";

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimationComplete(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase === "done") {
      document.body.style.overflow = menu ? "hidden" : "";
      return;
    }
    document.body.style.overflow = "hidden";
    if (phase === "intro" && animationComplete && imagesReady) setPhase("out");
    if (phase === "out") {
      const timer = window.setTimeout(() => setPhase("done"), 1000);
      return () => window.clearTimeout(timer);
    }
  }, [phase, animationComplete, imagesReady, menu]);

  useEffect(() => {
    if (phase !== "done") return;
    document.body.style.overflow = menu ? "hidden" : "";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [menu, phase]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Reveal the full storefront progressively as each section enters the viewport.
    const targets = document.querySelectorAll(
      "main.home > section:not(.hero), main.home > section:not(.hero) > *, main.home .sport, main.home .card, main.home > footer > *"
    );
    targets.forEach((el, index) => {
      el.classList.add("scroll-reveal");
      (el as HTMLElement).style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 75}ms`);
    });

    const io = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }), { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });

    targets.forEach((el) => io.observe(el));
    document.querySelectorAll("[data-r],[data-c]").forEach((el) => io.observe(el));
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    const cv = fire.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, visible = true;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const sp = document.createElement("canvas");
    sp.width = sp.height = 32;
    const sc = sp.getContext("2d")!;
    const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,230,160,1)"); g.addColorStop(0.25, "rgba(255,120,30,.9)");
    g.addColorStop(0.6, "rgba(229,9,25,.35)"); g.addColorStop(1, "rgba(229,9,25,0)");
    sc.fillStyle = g; sc.fillRect(0, 0, 32, 32);
    type P = { x: number; y: number; vx: number; vy: number; s: number; life: number; max: number; ph: number };
    const mk = (init: boolean): P => {
      const max = 3 + Math.random() * 4;
      return { x: Math.random() * w, y: init ? Math.random() * h : h + 10, vx: (Math.random() - 0.5) * 0.3, vy: -(0.5 + Math.random() * 1.2), s: 6 + Math.random() * 14, life: init ? Math.random() * max : 0, max, ph: Math.random() * 6.28 };
    };
    const ps: P[] = Array.from({ length: w < 700 ? 35 : 70 }, () => mk(true));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    let last = performance.now();
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((t - last) / 16.7, 3);
      last = t;
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of ps) {
        p.life += dt / 60;
        if (p.life > p.max || p.y < -20) { Object.assign(p, mk(false)); continue; }
        p.x += (p.vx + Math.sin(t / 700 + p.ph) * 0.35) * dt;
        p.y += p.vy * dt;
        const k = p.life / p.max;
        ctx.globalAlpha = Math.sin(Math.PI * k) * 0.7 * (0.35 + 0.65 * (p.y / h)) * (0.7 + 0.3 * Math.sin(t / 90 + p.ph));
        const sz = p.s * (1 - k * 0.5);
        ctx.drawImage(sp, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, []);

  const move = (e: React.MouseEvent<HTMLElement>) => {
    const el = hero.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--px", String(x - 0.5));
    el.style.setProperty("--py", String(y - 0.5));
  };

  return (
    <>
      {phase !== "done" && (
        <div className={`intro-wrap${phase === "out" ? " lift" : ""}`}>
          <div className="intro">
            <div className="intro-light-field" aria-hidden="true"><i className="intro-beam intro-beam-a" /><i className="intro-beam intro-beam-b" /><i className="intro-beam intro-beam-c" /><i className="intro-lightning" /><i className="intro-lightning intro-lightning-b" /></div>
            <div className="intro-bloom" aria-hidden="true" />
            <div className="intro-stage">
              <div className="intro-logo" role="img" aria-label="Athletic Dept">
                <svg className="intro-outline" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M6 3H42L46 11V29L24 46L2 29V11Z" />
                  <path d="M24 9L37 37H31.4L24 20.5L16.6 37H11Z" />
                  <path d="M19.7 30H28.3L26.5 26H21.5Z" />
                </svg>
                <svg className="intro-fill" viewBox="0 0 48 48" aria-hidden="true">
                  <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff4d59" /><stop offset=".5" stopColor="#e50919" /><stop offset="1" stopColor="#a8000e" /></linearGradient></defs>
                  <path className="f-shield" d="M6 3H42L46 11V29L24 46L2 29V11Z" />
                  <path className="f-a" d="M24 9L37 37H31.4L24 20.5L16.6 37H11Z" />
                  <path className="f-bar" d="M19.7 30H28.3L26.5 26H21.5Z" />
                </svg>
                <i className="intro-scan intro-scan-a" aria-hidden="true" /><i className="intro-scan intro-scan-b" aria-hidden="true" />
              </div>
              <div className="intro-meta"><span className="intro-rule" aria-hidden="true" /></div>
            </div>
            <div className="intro-grain" aria-hidden="true" />
          </div>
        </div>
      )}

      <main className={`home${ready ? " is-ready" : ""}`}>
        <header className={`hd${scrolled ? " s" : ""}${menu ? " m" : ""}`}>
          <a className="lg" href="#top" aria-label="Athletic Dept home">
            <svg className="lg-mark" viewBox="0 0 48 48" aria-hidden="true"><path className="lg-shield" d="M6 3H42L46 11V29L24 46L2 29V11Z" /><path className="lg-a" d="M24 9L37 37H31.4L24 20.5L16.6 37H11Z" /><path className="lg-bar" d="M19.7 30H28.3L26.5 26H21.5Z" /></svg>
            <span className="lg-word"><b>Athletic</b><b>Dept</b></span>
          </a>
          <div className="hd-r">
            <a className="hd-cart" href="/cart">Bag</a><a className="hd-cta" href="#shortlist">Shop now<ArrowUpRight size={16} /></a>
            <button className={`mb${menu ? " on" : ""}`} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={handleMenuTap}>
              <span className="mb-t">{menu ? "Close" : "Menu"}</span><span className="mb-i" aria-hidden="true"><i /><i /><i /></span>
            </button>
          </div>
        </header>

        <div className={`menu${menu ? " open" : ""}`} aria-hidden={!menu}>
          <nav aria-label="Primary">{links.map((l, i) => <a key={l.n} href={l.h} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)} style={d(`${0.2 + i * 0.09}s`)}><span>{l.n}</span><ArrowUpRight size={40} strokeWidth={1.2} /></a>)}</nav>
          <p>Equipment for the obsessed</p>
        </div>

        <section className="hero" id="top" ref={hero} onMouseMove={move}>
          <div className="hero-bg" /><div className="hero-shade" /><div className="hero-glow" />
          <div className="hero-flames" aria-hidden="true">{flames.map((f, i) => <i key={i} style={{ left: f.l, height: `${f.h * 100}%`, animationDuration: f.t, animationDelay: f.d }} />)}</div>
          <canvas className="hero-fire" ref={fire} aria-hidden="true" />
          <div className="hero-copy"><p className="hero-eyebrow"><span /> PERFORMANCE EQUIPMENT <i /> BUILT FOR THE GAME</p><h1 className="hx" aria-label="Play without limits."><span className="hx-l" aria-hidden="true"><span>Play without</span></span><span className="hx-l" aria-hidden="true"><span className="hx-red">limits.</span></span></h1></div>
          <div className="cta fade" style={d("1.2s")}><a className="cta-p" href="#sports">Shop equipment<span className="cta-i"><ArrowUpRight size={20} /></span></a><a className="cta-g" href="#shortlist">Explore</a></div>
        </section>

        <section id="sports">
          <div className="sports-head"><h2 className="h2 serif out" data-c>Your sport.</h2><p data-r style={d(".3s")}>Featured sports. One standard.</p></div>
          <div className="sports">
            {sports.map((s) => (
              <a href="#shortlist" className="sport" key={s.name}>
                <img src={s.img} alt={`${s.name} action`} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                <span className="sport-shade" aria-hidden="true" />
                <span className="sport-top"><span>ATHLETIC DEPT</span><span>{s.n}</span></span>
                <span className="sport-orbit" aria-hidden="true" />
                <div className="sport-in"><small>{s.n} / {storeProducts.filter(p => p.category === s.name).length} products</small><h3 className="serif">{s.name}</h3><p>{s.sub}</p><span className="sport-action">Explore sport <ArrowUpRight size={17} /></span></div>
              </a>
            ))}
          </div>
        </section>

        <section className="sec" id="shortlist">
          <div className="sec-head"><h2 className="h2 serif"><span className="out" data-c>The good</span> <span className="red" data-c style={d(".25s")}>stuff.</span></h2><a className="link" href="#shortlist">View all equipment</a></div>
          <div className="catalogue-tools"><label className="catalogue-search"><span className="sr-only">Search equipment</span><input value={catalogueQuery} onChange={e=>setCatalogueQuery(e.target.value)} placeholder="Search equipment..." /></label><div className="catalogue-filters" aria-label="Filter by sport">{["All",...availableCategories].map(category=><button type="button" key={category} className={catalogueCategory===category?"active":""} onClick={()=>setCatalogueCategory(category)}>{category}</button>)}</div></div><p className="catalogue-count">{visibleProducts.length} ITEMS / {catalogueCategory.toUpperCase()}</p>{visibleProducts.length===0?<div className="catalogue-empty"><b>No equipment found.</b><span>Try another search or sport category.</span><button type="button" onClick={()=>{setCatalogueQuery("");setCatalogueCategory("All")}}>Clear filters</button></div>:<div className="grid">{visibleProducts.map((p, i) => <a href={`/products/${p.slug}`} className="card" key={p.slug} data-r style={d(`${i * 0.12}s`)}><div className="card-img"><img src={p.image} alt={p.name} onError={(e) => { e.currentTarget.style.display = "none"; }} /><span className="tag">{p.tag}</span><span className="add">View product</span></div><h3 className="serif">{p.name}</h3><small>{p.category} / {p.detail}</small><div className="price"><strong>{formatPrice(p.price)}</strong>{p.oldPrice && <del>{formatPrice(p.oldPrice)}</del>}</div></a>)}</div>}
        </section>

        <section className="std" id="standard">
          <div className="std-txt">
            <span className="std-kicker">THE ATHLETIC DEPT STANDARD</span>
            <h2 className="h2 serif"><span className="cl out">Not just equipment.</span><span className="cl red">An edge.</span></h2>
            <p data-r style={d(".4s")}>Performance-first gear for athletes who take their game personally.</p>
            <div className="perks" data-r style={d(".55s")}><span className="perk"><Truck size={20} />Fast delivery</span><span className="perk"><ShieldCheck size={20} />No compromise</span><span className="perk"><RefreshCw size={20} />Easy returns</span></div>
          </div>
        </section>

        <footer className="foot">
          <div className="foot-main">
            <a className="foot-brand" href="#top" aria-label="Athletic Dept home"><svg className="foot-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 3H42L46 11V29L24 46L2 29V11Z" /><path d="M24 9L37 37H31.4L24 20.5L16.6 37H11Z" /><path d="M19.7 30H28.3L26.5 26H21.5Z" /></svg><span><b>Athletic</b><b>Dept</b></span></a>
            <nav className="foot-links" aria-label="Footer quick links"><a href="#sports">Sports</a><a href="#shortlist">Shop</a><a href="#standard">Our standard</a></nav>
            <a className="foot-top" href="#top">Back to top <ArrowUpRight size={15} /></a>
          </div>
          <div className="foot-bottom"><span>© 2026 Athletic Dept.</span><span className="foot-note">PLAY WITHOUT LIMITS<span>.</span></span><span>Equipment for the obsessed</span></div>
        </footer>
      </main>
    </>
  );
}
