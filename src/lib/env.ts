import "server-only";
import { z } from "zod";

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  SUPABASE_RPC_SECRET: z.string().min(32),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default("google/gemma-4-31b-it:free"),
  TURNSTILE_SECRET_KEY: z.string().optional(),
});

let cached: z.infer<typeof serverSchema> | null = null;

/** Server-only environment. Never import from client components. */
export function serverEnv() {
  if (!cached) cached = serverSchema.parse(process.env);
  return cached;
}
