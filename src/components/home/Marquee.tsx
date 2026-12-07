/** Infinite marquee of values (CSS only; paused for reduced motion). */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative flex overflow-hidden border-y border-line bg-white py-5" aria-hidden>
      <div className="marquee flex shrink-0 items-center gap-10 pr-10">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-2xl font-semibold whitespace-nowrap text-ink sm:text-3xl">
            {t}
            <span className={["text-green", "text-orange", "text-blue", "text-purple", "text-red", "text-sky"][i % 6]}>✦</span>
          </span>
        ))}
      </div>
      <div className="marquee flex shrink-0 items-center gap-10 pr-10">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-2xl font-semibold whitespace-nowrap text-ink sm:text-3xl">
            {t}
            <span className={["text-green", "text-orange", "text-blue", "text-purple", "text-red", "text-sky"][i % 6]}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
