import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { serverEnv } from "@/lib/env";

/** Client IP as seen by the platform edge (Vercel sets x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "0.0.0.0").trim();
}

/** Non-reversible, keyed bucket id so raw IPs are never stored. */
export async function clientBucket(scope: string): Promise<string> {
  const ip = await clientIp();
  return createHmac("sha256", serverEnv().SUPABASE_RPC_SECRET).update(`${scope}:${ip}`).digest("hex").slice(0, 32);
}
