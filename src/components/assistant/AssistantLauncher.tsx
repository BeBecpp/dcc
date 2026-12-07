"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Phone, ShieldAlert, X } from "lucide-react";
import { Dazukhan, DazukhanAvatar, MASCOT_NAME } from "@/components/mascot/Dazukhan";
import { cn } from "@/lib/cn";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["Яаж гишүүн болох вэ?", "Санал хүсэлтээ хаана илгээх вэ?", "Сумын зөвлөлүүд хаана байдаг вэ?", "Тусламж хэрэгтэй бол хаашаа залгах вэ?"];

/** Renders **bold** and [text](url) only. Links are limited to site paths and https. */
function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={k++}>{m[1]}</strong>);
    else {
      const href = m[3];
      if (href.startsWith("/") && !href.startsWith("//")) out.push(<Link key={k++} href={href} className="font-semibold text-blue underline">{m[2]}</Link>);
      else if (href.startsWith("https://")) out.push(<a key={k++} href={href} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-blue underline">{m[2]}</a>);
      else out.push(m[2]);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export function AssistantLauncher({ aiEnabled }: { aiEnabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const t = (e.target as HTMLElement | null)?.closest("[data-open-assistant]");
      if (t) { e.preventDefault(); setOpen(true); }
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 150); }, [open]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }, [msgs, reduce]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q.slice(0, 1200) }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-10) }) });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      setMsgs([...next, { role: "assistant", content: "Уучлаарай, одоогоор холбогдож чадсангүй. Түр хүлээгээд дахин оролдоорой. Яаралтай үед **108** эсвэл **102** дугаарт залгаарай." }]);
    } finally {
      setBusy(false);
    }
  }

  const state = busy ? "thinking" : input ? "listening" : msgs.length ? "helping" : "greeting";

  return (
    <div data-assistant>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: 0.8 }}
            className="group fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-white p-1.5 sm:pr-5 shadow-[0_18px_50px_-15px_rgb(11_45_107/0.55)] ring-1 ring-line transition hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
            aria-label={`${MASCOT_NAME} туслахыг нээх`}
          >
            <DazukhanAvatar size={48} />
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-bold text-ink">{MASCOT_NAME}</span>
              <span className="block text-xs text-ink-3">Асуух зүйл байна уу?</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-modal="false"
            aria-label={`${MASCOT_NAME} — сайтын туслах`}
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={reduce ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-2 bottom-2 z-50 flex max-h-[min(44rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-[1.75rem] bg-paper shadow-[0_40px_100px_-30px_rgb(7_29_71/0.6)] ring-1 ring-line sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[25rem]"
          >
            <header className="relative flex items-center gap-3 overflow-hidden bg-blue-deep px-5 py-4 text-white">
              <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(/brand/pattern/grid-outline.webp)", backgroundSize: "380px auto", mixBlendMode: "screen" }} />
              <DazukhanAvatar size={44} className="relative" />
              <div className="relative flex-1">
                <h2 className="font-display text-base font-semibold">{MASCOT_NAME}</h2>
                <p className="text-xs text-white/70">{aiEnabled ? "AI туслах · сайтын мэдээллээс хариулна" : "Сайтын мэдээллээс хайж хариулна"}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="relative grid size-9 place-items-center rounded-full hover:bg-white/10" aria-label="Хаах">
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
              {msgs.length === 0 && (
                <div className="flex flex-col items-center text-center">
                  <Dazukhan state={state} size={150} />
                  <p className="mt-3 font-display text-lg font-semibold">Сайн уу! Би {MASCOT_NAME} байна.</p>
                  <p className="mt-1 max-w-[18rem] text-sm text-ink-2">Зөвлөл, гишүүнчлэл, арга хэмжээний талаар асуугаарай.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => send(s)} className="rounded-full bg-white px-3 py-2 text-left text-sm font-medium text-ink-2 ring-1 ring-line transition hover:text-ink hover:ring-ink-3">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
                  {m.role === "assistant" && <DazukhanAvatar size={30} className="mt-1" />}
                  <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-wrap", m.role === "user" ? "rounded-br-sm bg-blue text-white" : "rounded-bl-sm bg-white text-ink ring-1 ring-line")}>
                    {m.content ? <RichText text={m.content} /> : (
                      <span className="inline-flex gap-1 py-1" aria-label="Бичиж байна">
                        <span className="size-1.5 animate-bounce rounded-full bg-ink-3" /><span className="size-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:.15s]" /><span className="size-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:.3s]" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line bg-white px-3 pt-3 pb-2">
              <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2">
                <label htmlFor="assistant-input" className="sr-only">Асуултаа бичнэ үү</label>
                <textarea
                  id="assistant-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  rows={1}
                  maxLength={1200}
                  placeholder="Асуултаа бичээрэй…"
                  className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl bg-paper px-4 py-2.5 text-[0.95rem] outline-none ring-1 ring-line focus:ring-2 focus:ring-blue"
                />
                <button type="submit" disabled={busy || !input.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-orange text-ink transition disabled:opacity-40" aria-label="Илгээх">
                  <ArrowUp className="size-5" aria-hidden />
                </button>
              </form>
              <p className="mt-2 flex items-start gap-1.5 px-1 text-[0.7rem] leading-snug text-ink-3">
                <ShieldAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                Хувийн мэдээлэл (утас, хаяг, регистр) бүү бичээрэй. Яаралтай үед
                <a href="tel:108" className="inline-flex items-center gap-0.5 font-bold text-red-ink"><Phone className="size-3" aria-hidden />108</a>,
                <a href="tel:102" className="font-bold text-red-ink">102</a>.
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
