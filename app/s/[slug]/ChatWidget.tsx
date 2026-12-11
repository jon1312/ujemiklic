"use client";
import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
const SUGGESTIONS = ["Kakšne so cene?", "Kdaj imate odprto?", "Kje se nahajate?", "Kako rezerviram?"];

export default function ChatWidget({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", content: `Pozdravljeni! Sem AI asistent (umetna inteligenca) za ${name}. Kako vam lahko pomagam? (You can also write in English.)` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open, busy]);
  // na telefonu dvigni gumb, ko je na zaslonu vrstica za rezervacijo
  const [lift, setLift] = useState(false);
  useEffect(() => {
    const el = document.getElementById("rezervacija");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setLift(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (open) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, messages: next.slice(1) }),
      });
      const data = await res.json().catch(() => ({}));
      setMsgs([...next, { role: "assistant", content: data.reply || data.error || "Prišlo je do napake. Poskusite znova." }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "Povezava ni uspela. Poskusite znova." }]);
    } finally {
      setBusy(false);
    }
  }

  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  return (
    <>
      {open && (
        <div className="sp-chat" role="dialog" aria-label={`Klepet z AI asistentom ${name}`}>
          <div className="sp-chat-head">
            <span className="sp-chat-av">{initials}</span>
            <div><b>{name}</b><span>AI asistent · odgovori v nekaj sekundah</span></div>
            <button className="sp-chat-x" onClick={() => setOpen(false)} aria-label="Zapri klepet">×</button>
          </div>
          <div className="sp-chat-log" ref={logRef} aria-live="polite">
            {msgs.map((m, i) => <div key={i} className={`sp-msg ${m.role}`}>{m.content}</div>)}
            {busy && <div className="sp-typing" aria-label="Pišem"><i /><i /><i /></div>}
            {msgs.length === 1 && !busy && (
              <div className="sp-chips">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
              </div>
            )}
          </div>
          <div className="sp-chat-note">Odgovarja umetna inteligenca. Termin rezervirate v obrazcu.</div>
          <form className="sp-chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Vpišite vprašanje …" maxLength={600} aria-label="Vprašanje" />
            <button disabled={busy || !input.trim()} aria-label="Pošlji">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
        </div>
      )}
      <button className={`sp-fab${lift ? " lift" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Zapri klepet" : "Vprašajte AI asistenta"}>
        <span className="ic">
          {open
            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" /></svg>}
        </span>
        <span className="lbl">{open ? "Zapri" : "Imate vprašanje?"}</span>
      </button>
    </>
  );
}
