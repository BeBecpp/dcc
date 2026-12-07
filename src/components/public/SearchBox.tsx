import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

/** Plain GET search form: works without JavaScript and keeps URLs shareable. */
export function SearchBox({ action, defaultValue, placeholder = "Хайх…", hidden = {}, className, size = "md", label = "Хайх" }: {
  action: string; defaultValue?: string; placeholder?: string; hidden?: Record<string, string | undefined>; className?: string; size?: "md" | "lg"; label?: string;
}) {
  return (
    <form action={action} method="get" role="search" className={cn("relative flex w-full items-center", className)}>
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <label htmlFor={`q-${action}`} className="sr-only">{label}</label>
      <Search className={cn("pointer-events-none absolute left-4 text-ink-3", size === "lg" ? "size-5" : "size-4")} aria-hidden />
      <input
        id={`q-${action}`}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={80}
        autoComplete="off"
        className={cn(
          "w-full rounded-full border-[1.5px] border-line bg-white pr-28 text-ink shadow-sm transition placeholder:text-ink-3 hover:border-ink-3 focus:border-blue focus:shadow-[0_0_0_4px_rgb(21_72_156/0.14)] focus:outline-none",
          size === "lg" ? "h-16 pl-12 text-lg" : "h-12 pl-11",
        )}
      />
      <button type="submit" className={cn("absolute right-1.5 inline-flex items-center rounded-full bg-blue font-semibold text-white transition hover:bg-blue-deep", size === "lg" ? "h-13 px-6" : "h-9 px-4 text-sm")}>
        Хайх
      </button>
    </form>
  );
}
