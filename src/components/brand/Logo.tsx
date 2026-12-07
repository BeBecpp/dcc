import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Official Darkhan-Uul Children's Council lockup (МХЗ mark + name), used
 * unaltered. `inverted` swaps to the white-text variant for dark surfaces.
 */
export function Logo({ className, compact = false, inverted = false, link = true }: { className?: string; compact?: boolean; inverted?: boolean; link?: boolean }) {
  const img = compact ? (
    <Image src="/brand/mhz-mark.png" alt="" width={794} height={257} priority className="h-7 w-auto" />
  ) : (
    <Image src={inverted ? "/brand/mhz-logo-full-light.png" : "/brand/mhz-logo-full.png"} alt="" width={1200} height={287} priority className="h-10 w-auto sm:h-11" />
  );
  if (!link) return <span className={cn("inline-flex items-center", className)}>{img}</span>;
  return (
    <Link href="/" className={cn("inline-flex items-center", className)} aria-label="Дархан-Уул аймгийн Хүүхдийн Зөвлөл — нүүр хуудас">
      {img}
    </Link>
  );
}
