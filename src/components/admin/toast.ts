"use client";
import { useSyncExternalStore } from "react";

export type ToastTone = "success" | "error" | "info";
export type ToastItem = { id: number; message: string; tone: ToastTone };

let items: ToastItem[] = [];
let seq = 0;
const listeners = new Set<() => void>();
const EMPTY: ToastItem[] = [];

function emit() {
  for (const l of listeners) l();
}

export function dismissToast(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

/** Shows a short Mongolian status message in the Council OS toaster. */
export function toast(message: string, tone: ToastTone = "success") {
  const id = ++seq;
  items = [...items.slice(-3), { id, message, tone }];
  emit();
  setTimeout(() => dismissToast(id), tone === "error" ? 7000 : 4000);
}

export function useToasts() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => items,
    () => EMPTY,
  );
}
