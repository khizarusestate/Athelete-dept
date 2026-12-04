"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole, ShieldCheck, Activity, Fingerprint, KeyRound, CheckCircle2, AlertCircle, LoaderCircle } from "lucide-react";

const CREDENTIAL_KEY = "athletic-dept-admin-passkey";

function toBase64Url(bytes: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string) {
  const base = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base + "=".repeat((4 - base.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return bytes;
}

export default function AdminGate() {
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"fingerprint" | "pin">("fingerprint");

  const showSuccess = (method: string) => {
    setStatus("success");
    setMessage(`${method} verified successfully. Admin gate access confirmed.`);
  };

  const verifyPin = async () => {
    setBusy(true);
    setStatus("idle");
    setMessage("");
    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Incorrect PIN. Please try again.");
      setStatus("success");
      setMessage("PIN verified. Opening admin control center…");
      window.location.href = "/admin";
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to verify PIN.");
      setPin("");
    } finally {
      setBusy(false);
    }
  };

  const verifyFingerprint = async () => {
    setStatus("idle");
    setMessage("");
    if (!window.isSecureContext || !navigator.credentials || !window.PublicKeyCredential) {
      setStatus("error");
      setMessage("Passkeys require a supported browser and secure HTTPS connection.");
      return;
    }
    setBusy(true);
    try {
      const saved = localStorage.getItem(CREDENTIAL_KEY);
      let credentialId = saved;

      if (!credentialId) {
        const created = await navigator.credentials.create({
          publicKey: {
            challenge: randomBytes(32),
            rp: { name: "Athletic Dept", id: window.location.hostname },
            user: {
              id: randomBytes(16),
              name: "athletic-dept-admin",
              displayName: "Athletic Dept Admin",
            },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
              residentKey: "preferred",
            },
            timeout: 60000,
            attestation: "none",
          },
        }) as PublicKeyCredential | null;

        if (!created) throw new Error("Passkey setup was cancelled.");
        credentialId = toBase64Url(created.rawId);
        localStorage.setItem(CREDENTIAL_KEY, credentialId);
      }

      const result = await navigator.credentials.get({
        publicKey: {
          challenge: randomBytes(32),
          rpId: window.location.hostname,
          allowCredentials: [{ type: "public-key", id: fromBase64Url(credentialId) }],
          userVerification: "required",
          timeout: 60000,
        },
      });
      if (!result) throw new Error("Biometric verification was cancelled.");
      showSuccess("Biometric / passkey");
    } catch (error) {
      const err = error as Error;
      setStatus("error");
      setMessage(err.name === "NotAllowedError"
        ? "Verification cancelled or timed out. Try again, or use your PIN."
        : err.message || "This device could not complete passkey verification. Use your PIN.");
    } finally {
      setBusy(false);
    }
  };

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
          <div className="gate-emblem">
            <span className="gate-emblem-ring gate-ring-one" />
            <span className="gate-emblem-ring gate-ring-two" />
            <span className="gate-emblem-core"><LockKeyhole size={34} strokeWidth={1.25} /></span>
            <span className="gate-cross gate-cross-a" />
            <span className="gate-cross gate-cross-b" />
          </div>
        </div>
        <p className="gate-eyebrow"><span /> AUTHORIZED PERSONNEL ONLY <span /></p>
        <h1>ADMIN <em>ACCESS.</em></h1>
        <p className="gate-copy">Choose your secure verification method to continue.</p>

        <div className="gate-panel">
          <div className="gate-panel-head">
            <span><ShieldCheck size={16} /> SECURITY GATE</span>
            <span className="gate-code">AD / 001</span>
          </div>
          <div className="gate-divider" />
          <div className="gate-tabs" role="tablist" aria-label="Verification method">
            <button type="button" className={`gate-tab ${mode === "fingerprint" ? "active" : ""}`} onClick={() => { setMode("fingerprint"); setStatus("idle"); setMessage(""); }}>
              <Fingerprint size={17} /> FINGERPRINT
            </button>
            <button type="button" className={`gate-tab ${mode === "pin" ? "active" : ""}`} onClick={() => { setMode("pin"); setStatus("idle"); setMessage(""); }}>
              <KeyRound size={17} /> PIN CODE
            </button>
          </div>

          {mode === "fingerprint" ? (
            <div className="gate-method">
              <button className={`gate-fingerprint ${busy ? "scanning" : ""}`} type="button" onClick={verifyFingerprint} disabled={busy}>
                {busy ? <LoaderCircle size={34} /> : <Fingerprint size={38} />}
                <span>{busy ? "VERIFYING..." : "TAP TO VERIFY"}</span>
              </button>
              <p className="gate-method-hint">First use on this device will register a passkey. Your device may ask for fingerprint, face unlock, or screen-lock PIN.</p>
            </div>
          ) : (
            <form className="gate-method" onSubmit={(e) => { e.preventDefault(); verifyPin(); }}>
              <label className="gate-input-label" htmlFor="admin-pin">8-DIGIT ADMIN PIN</label>
              <input id="admin-pin" className="gate-pin-input" type="password" inputMode="numeric" autoComplete="off" maxLength={8} value={pin} onChange={(e) => { setPin(e.target.value.split("").filter((ch) => ch >= "0" && ch <= "9").join("").slice(0, 8)); setStatus("idle"); setMessage(""); }} placeholder="••••••••" />
              <button className="gate-disabled gate-pin-submit" type="submit" disabled={pin.length !== 8}>VERIFY PIN <ArrowUpRight size={16} /></button>
            </form>
          )}

          {status !== "idle" && (
            <div className={`gate-feedback ${status}`} role="status">
              {status === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span>{message}</span>
            </div>
          )}
          <p className="gate-note">Use your admin PIN to open the control center. Biometric prompt is a device passkey demo and does not yet create an authenticated server session.</p>
        </div>
        <Link href="/" className="gate-back"><ArrowLeft size={15} /> RETURN TO STORE <ArrowUpRight size={14} /></Link>
      </section>
      <footer className="gate-footer"><span>ATHLETIC DEPT. / INTERNAL</span><span>EST. FOR THE OBSESSED</span></footer>
    </main>
  );
}
