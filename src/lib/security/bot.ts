import "server-only";
import { serverEnv } from "@/lib/env";

/**
 * Abuse prevention for public forms: a hidden honeypot field, a minimum fill
 * time, and optional Cloudflare Turnstile when keys are configured.
 */
export async function passesBotChecks(form: FormData): Promise<boolean> {
  if (String(form.get("website") ?? "").length > 0) return false; // honeypot
  const started = Number(form.get("_started") ?? 0);
  if (!Number.isFinite(started) || Date.now() - started < 2500) return false;
  const secret = serverEnv().TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  const token = String(form.get("cf-turnstile-response") ?? "");
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
