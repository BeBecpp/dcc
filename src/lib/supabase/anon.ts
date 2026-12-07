import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./public-env";

/**
 * Cookie-less client for PUBLIC data only (always the `anon` role). Used for
 * the AI assistant retrieval so it can never see private rows, regardless of
 * who is signed in.
 */
export function createAnonClient() {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
