"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole, ShieldCheck, Activity } from "lucide-react";

export default function AdminGate() {
  const [pulse, setPulse] = useState(false);

  return (
    <main className="gate-shell">
      <div className="gate-grid" aria-hidden="true" />
      <div className="gate-noise" aria-hidden="true" />
      <div className="gate-glow gate-glow-a" aria-hidden="true" />
      <div className="gate-glow gate-glow-b" aria-hidden="true" />

      <header className="gate-top">
        <Link href="/" className="gate-brand" aria-label="Back to Athletic Dept">
          <span className="gate-brand-mark">A</span>
          <span><b>ATHLETIC</b><b>DEPT.</b></span>
        </Link>
        <span className="gate-status"><i /> PRIVATE SYSTEM</span>
      </header>

      <section className="gate-content">
        <div className="gate-emblem-wrap">
          <div className={`gate-emblem${pulse ? " is-pulsing" : ""}`}>
            <span className="gate-emblem-ring gate-ring-one" />
            <span className="gate-emblem-ring gate-ring-two" />
            <span className="gate-emblem-core"><LockKeyhole size={34} strokeWidth={1.25} /></span>
            <span className="gate-cross gate-cross-a" />
            <span className="gate-cross gate-cross-b" />
          </div>
        </div>

        <p className="gate-eyebrow"><span /> AUTHORIZED PERSONNEL ONLY <span /></p>
        <h1>ADMIN <em>ACCESS.</em></h1>
        <p className="gate-copy">You have reached the private Athletic Dept. control entrance.</p>

        <div className="gate-panel">
          <div className="gate-panel-head">
            <span><ShieldCheck size={16} /> SECURITY GATE</span>
            <span className="gate-code">AD / 001</span>
          </div>
          <div className="gate-divider" />
          <div className="gate-locked">
            <Activity size={17} />
            <div><b>PORTAL INITIALIZED</b><small>Authentication layer is not connected yet.</small></div>
            <span className="gate-lock-state">LOCKED</span>
          </div>
          <button className="gate-disabled" type="button" disabled>
            ACCESS VERIFICATION <LockKeyhole size={15} />
          </button>
          <p className="gate-note">Admin authentication will be configured in the next stage.</p>
        </div>

        <Link href="/" className="gate-back"><ArrowLeft size={15} /> RETURN TO STORE <ArrowUpRight size={14} /></Link>
      </section>

      <footer className="gate-footer"><span>ATHLETIC DEPT. / INTERNAL</span><span>EST. FOR THE OBSESSED</span></footer>
    </main>
  );
}
