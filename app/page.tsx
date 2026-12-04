"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RefreshCw, ShieldCheck, Truck } from "lucide-react";

const u = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=88`;
const sports = [
  { n: "01", name: "Cricket", sub: "Own the crease.", count: "120+ products", img: u("1531415074968-036ba1b575da", 1200) },
  { n: "02", name: "Football", sub: "Make your moment.", count: "86+ products", img: u("1574629810360-7efbbe195018", 1200) },
  { n: "03", name: "Hockey", sub: "Play beyond limits.", count: "64+ products", img: u("1580748141549-71748dbe0b3d", 1200) },
];
const products = [
  { tag: "Best seller", name: "Pro Series Bat", cat: "Cricket / English willow", price: "Rs. 28,500", old: "Rs. 32,000", img: u("1624880357913-a8539238245b", 900) },
  { tag: "New arrival", name: "Elite Match Ball", cat: "Football / Size 5", price: "Rs. 8,900", old: "", img: u("1614632537423-1e6c2e7e0cc3", 900) },
  { tag: "Athlete pick", name: "Carbon Edge Stick", cat: "Hockey / 90% carbon", price: "Rs. 19,500", old: "", img: u("1580748141549-71748dbe0b3d", 900) },
  { tag: "Limited drop", name: "Pro Grip Gloves", cat: "Cricket / Batting", price: "Rs. 4,200", old: "Rs. 4,800", img: u("1517466787929-bc90951d0974", 900) },
];
const d = (s: string) => ({ "--d": s }) as React.CSSProperties;

export default function Home() {
  const [phase, setPhase] = useState<"intro" | "out" | "done">("intro");
  const [scrolled, setScrolled] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const ready = phase !== "intro";

  useEffect(() => {
    if (phase === "done") { document.body.style.overflow = ""; return; }
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => setPhase(phase === "intro" ? "out" : "done"), phase === "intro" ? 4000 : 1000);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll("[data-r],[data-c]").forEach((el) => io.observe(el));
    return () => { window.removeEventListener("scroll", onScroll); io.disconnect(); };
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
        <div className={`intro-wrap${phase === "out" ? " lift" : ""}`} onClick={() => setPhase("out")}>
          <div className="intro">
            <div className="intro-bloom" aria-hidden="true" />
            <div className="intro-stage">
              <h1 className="intro-word" aria-label="Athletic Dept">
                <span className="intro-outline" aria-hidden="true">Athletic Dept</span>
                <span className="intro-fill" aria-hidden="true">Athletic Dept</span>
                <i className="intro-scan intro-scan-a" aria-hidden="true" />
                <i className="intro-scan intro-scan-b" aria-hidden="true" />
              </h1>
              <div className="intro-meta">
                <span className="intro-rule" aria-hidden="true" />
                <p className="intro-tag">Equipment for the obsessed</p>
              </div>
            </div>
            <div className="intro-grain" aria-hidden="true" />
          </div>
        </div>
      )}

      <main className={`home${ready ? " is-ready" : ""}`}>
        <header className={`hd${scrolled ? " s" : ""}`}>
          <a className="logo" href="#top">Athletic Dept<i>.</i></a>
          <nav>
            <a href="#sports">Sports</a>
            <a href="#shortlist">Shortlist</a>
            <a href="#standard">Standard</a>
          </nav>
        </header>

        <section className="hero" id="top" ref={hero} onMouseMove={move}>
          <div className="hero-bg" />
          <div className="hero-shade" />
          <div className="hero-glow" />
          <div>
            <h1 className="hx" aria-label="Play without limits.">
              <span className="hx-l" aria-hidden="true"><span>Play without</span></span>
              <span className="hx-l" aria-hidden="true"><span className="hx-red">limits.</span></span>
            </h1>
          </div>
          <div className="cta fade" style={d("1.2s")}>
            <a className="cta-p" href="#sports">Shop equipment<span className="cta-i"><ArrowUpRight size={20} /></span></a>
            <a className="cta-g" href="#shortlist">Explore</a>
          </div>
        </section>

        <section className="tick" aria-hidden="true">
          <div className="tick-t">{[0, 1, 2, 3].map((i) => <span key={i}>Play <b>✦</b> <em>Perform</em> <b>✦</b> Repeat <b>✦</b> <em>No shortcuts</em> <b>✦</b></span>)}</div>
        </section>

        <section id="sports">
          <div className="sec" style={{ paddingBottom: 56 }}>
            <h2 className="h2 serif out" data-c>Your sport.</h2>
          </div>
          <div className="sports">
            {sports.map((s) => (
              <a href="#shortlist" className="sport" key={s.name}>
                <img src={s.img} alt={`${s.name} equipment`} />
                <div className="sport-in"><small>{s.n} / {s.count}</small><h3 className="serif">{s.name}</h3><p>{s.sub}</p></div>
              </a>
            ))}
          </div>
        </section>

        <section className="sec" id="shortlist">
          <div className="sec-head">
            <h2 className="h2 serif"><span className="out" data-c>The good</span> <span className="red" data-c style={d(".25s")}>stuff.</span></h2>
            <a className="link" href="#shortlist">View all equipment</a>
          </div>
          <div className="grid">
            {products.map((p, i) => (
              <a href="#shortlist" className="card" key={p.name} data-r style={d(`${i * 0.12}s`)}>
                <div className="card-img"><img src={p.img} alt={p.name} /><span className="tag">{p.tag}</span><span className="add">View product</span></div>
                <h3 className="serif">{p.name}</h3>
                <small>{p.cat}</small>
                <div className="price"><strong>{p.price}</strong>{p.old && <del>{p.old}</del>}</div>
              </a>
            ))}
          </div>
        </section>

        <section className="std" id="standard">
          <div className="std-img" role="img" aria-label="Athlete training on the field" />
          <div className="std-txt">
            <h2 className="h2 serif"><span className="cl out" data-c>Not just equipment.</span><span className="cl red" data-c style={d(".3s")}>An edge.</span></h2>
            <p data-r style={d(".4s")}>Performance-first gear for athletes who take their game personally.</p>
            <div className="perks" data-r style={d(".55s")}>
              <span className="perk"><Truck size={20} />Fast delivery</span>
              <span className="perk"><ShieldCheck size={20} />No compromise</span>
              <span className="perk"><RefreshCw size={20} />Easy returns</span>
            </div>
          </div>
        </section>

        <footer className="foot">
          <p className="foot-word serif out" data-c>Athletic Dept</p>
          <div className="foot-row"><span>© 2026 Athletic Dept.</span><span>Equipment for the obsessed</span></div>
        </footer>
      </main>
    </>
  );
}
