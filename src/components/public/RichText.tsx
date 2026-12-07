import { sanitizeRichText } from "@/lib/security/sanitize";
import { cn } from "@/lib/cn";

/** Renders editor HTML. Always sanitized at render time, even though it is also sanitized on save. */
export function RichText({ html, className }: { html: string | null | undefined; className?: string }) {
  const clean = html ? sanitizeRichText(html) : "";
  if (!clean.trim()) return null;
  return <div className={cn("prose-council", className)} dangerouslySetInnerHTML={{ __html: clean }} />;
}
