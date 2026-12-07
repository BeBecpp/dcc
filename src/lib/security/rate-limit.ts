import "server-only";
import { createAnonClient } from "@/lib/supabase/anon";
import { serverEnv } from "@/lib/env";
import { clientBucket } from "./request";

/**
 * Durable, database-backed fixed-window rate limit shared across all server
 * instances. Fails closed (returns false) if the database is unreachable.
 */
export async function rateLimit(scope: string, limit: number, windowSeconds: number): Promise<boolean> {
  try {
    const bucket = `${scope}:${await clientBucket(scope)}`;
    const { data, error } = await createAnonClient().rpc("check_rate_limit", {
      p_secret: serverEnv().SUPABASE_RPC_SECRET,
      p_bucket: bucket,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}
