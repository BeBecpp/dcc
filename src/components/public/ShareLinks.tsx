"use client";
import { useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";

const noopSubscribe = () => () => {};

/** Share buttons without third-party scripts: Facebook link, native share and copy link. */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  // Native share is only known on the client; the server snapshot is false to avoid hydration mismatches.
  const canShare = useSyncExternalStore(noopSubscribe, () => typeof navigator.share === "function", () => false);
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const btn = "inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink ring-1 ring-line transition hover:ring-ink-3";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={fb} target="_blank" rel="noopener noreferrer" className={btn}>
        <svg viewBox="0 0 24 24" className="size-4 fill-[#1877f2]" aria-hidden><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.09 24 12.07Z" /></svg>
        Facebook
      </a>
      {canShare && (
        <button type="button" className={btn} onClick={() => navigator.share({ title, url }).catch(() => {})}>
          <Share2 className="size-4" aria-hidden /> Хуваалцах
        </button>
      )}
      <button type="button" className={btn} onClick={copy}>
        {copied ? <Check className="size-4 text-green-ink" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
        {copied ? "Хуулсан" : "Холбоос хуулах"}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Холбоос санах ойд хуулагдлаа" : ""}</span>
    </div>
  );
}
