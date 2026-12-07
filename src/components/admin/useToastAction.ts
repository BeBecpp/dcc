"use client";
import { useActionState } from "react";
import type { ActionState } from "@/app/admin/_lib/types";
import { toast } from "./toast";

/**
 * useActionState wrapper that also shows a toast with the action's Mongolian
 * result message. No effects: the toast is raised inside the action wrapper.
 */
export function useToastAction(action: (prev: ActionState, form: FormData) => Promise<ActionState>, initial: ActionState = {}) {
  return useActionState<ActionState, FormData>(async (prev, form) => {
    const result = await action(prev, form);
    if (result.error) toast(result.error, "error");
    else if (result.ok) toast(result.message ?? "Хадгалагдлаа.", "success");
    return result.ok ? { ...result, nonce: (prev.nonce ?? 0) + 1 } : result;
  }, initial);
}
