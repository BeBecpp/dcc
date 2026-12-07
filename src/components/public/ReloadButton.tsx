"use client";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ReloadButton({ label = "Дахин ачаалах" }: { label?: string }) {
  return (
    <Button type="button" size="lg" className="mt-8" onClick={() => window.location.reload()}>
      <RotateCw className="size-5" aria-hidden /> {label}
    </Button>
  );
}
