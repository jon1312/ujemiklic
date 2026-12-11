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

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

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

  return (
    <>
      {open && (
        <div className="chat-box" role="dialog" aria-label={`Klepet z AI asistentom ${name}`}>
          <div className="chat-head">
            <b>AI asistent · {name}</b>
            <button onClick={() => setOpen(false)} aria-label="Zapri">×</button>
          </div>
          <div className="ai-note">Odgovarja umetna inteligenca. Za potrditev termina uporabite obrazec.</div>
          <div className="chat-log" ref={logRef} aria-live="polite">
            {msgs.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.content}</div>)}
            {busy && <div className="msg assistant muted">Pišem …</div>}
            {msgs.length === 1 && (
              <div className="chips">
                {SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
              </div>
            )}
          </div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Vpišite vprašanje …" maxLength={600} aria-label="Vprašanje" />
            <button className="btn small" disabled={busy || !input.trim()}>Pošlji</button>
          </form>
        </div>
      )}
      <button className="btn chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? "Zapri klepet" : "💬 Vprašaj AI asistenta"}
      </button>
    </>
  );
}
