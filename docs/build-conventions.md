# Build conventions (for contributors and agents)

Darkhan-Uul aimag Children's Council platform. Next.js 16.5 App Router, React 19.3, TypeScript strict,
Tailwind v4, Supabase (`@supabase/ssr`), Zod 4, lucide-react, motion. Package manager: pnpm (deps already installed).

## Non-negotiables
- **All user-facing text in natural Mongolian Cyrillic.** Code, comments and docs in English.
- **Never invent organisational facts**: no fake news, events, leaders, member counts, partners, contacts,
  dates or achievements. When the database has no rows, render an `EmptyState` (with the mascot) — never placeholder content.
  Allowed facts: soum names/areas/populations from the DB, emergency numbers 108/102 (`EMERGENCY` in `src/lib/site.ts`),
  slogan "Тэгш оролцоо — Хязгааргүй боломж", UN CRC general principles.
- Never log personal data, tokens or message bodies. Never send private data to OpenRouter.
- Never display a public participant/member directory.
- Data minimisation: never ask for national ID (регистр), home address or ID documents.
- Next.js 16: `params`/`searchParams` are Promises (`PageProps<'/news/[slug]'>`, `LayoutProps<'/'>` globals, route
  literal excludes route groups). `proxy.ts` replaces middleware. `cacheComponents` is **false** (request-time rendering).
  Read `node_modules/next/dist/docs/` when unsure. Use `refresh()` / `revalidatePath()` from `next/cache` after mutations.
- Typecheck with `npx next typegen && npx tsc --noEmit -p .` and keep it clean. Lint: `npx eslint <paths>`.

## Layout & routes
- Route groups: `src/app/(site)` (public shell: header/footer/assistant), `src/app/(auth)` (login/register/password,
  split-screen), `src/app/admin` (Council OS, own layout). `/account/password` lives in `(auth)`; `/account` in `(site)`.
- `src/proxy.ts` redirects unauthenticated `/admin*` and `/account*` to `/login?next=…`.

## Data & auth helpers (import, don't duplicate)
- `@/lib/supabase/server` → `createClient()` (cookie session; RLS applies). `@/lib/supabase/anon` → `createAnonClient()`
  (public only). Types: `@/types/database` (`Database`, `Tables<'x'>`, `Enums<'x'>`).
- `@/lib/data/public` → getSoums, getSoum, getNews({limit,offset,category,soumId,q}) → {items,count}, getNewsPost,
  getGallery, getCategories, getEvents({when,limit,soumId}), getEvent, getProjects, getOpportunities, getResources({transparency}),
  getActiveAnnouncements, getPartners, getFlags, getSettings, mediaUrl, asStats, asLeaders.
- `@/lib/auth/session` → getSessionUser() {id,email,aal,roles,soumIds,mustChangePassword}; requireUser(next);
  requireStaff(allowedRoles?, next) (redirects to /admin/mfa if not aal2); checkStaff(allowed?) for actions (null if denied).
- `@/lib/auth/roles` → AppRole, STAFF_ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS, MODULE_ACCESS, canAccessModule, isStaff.
- `@/lib/format` → formatDate, formatDateTime, formatShort, toLocalInput, fromLocalInput, slugify, label maps
  (AGE_BAND_LABELS, STATUS_LABELS, APPLICATION_STATUS_LABELS, REGISTRATION_STATUS_LABELS, FEEDBACK_STATUS_LABELS,
  OPPORTUNITY_KIND_LABELS, FEEDBACK_CATEGORIES, INTEREST_OPTIONS).
- `@/lib/security/sanitize` → sanitizeRichText (run on save AND render of HTML), plainText.
- `@/lib/security/rate-limit` → rateLimit(scope, limit, windowSeconds) (fails closed). `@/lib/security/bot` → passesBotChecks(form).
- `@/lib/safe-redirect` → safeNext(value, fallback).
- `@/lib/site` → SITE, EMERGENCY, MAIN_NAV, FOOTER_NAV. `@/lib/photos` → PHOTOS, GALLERY (real council photos).

## UI kit (import, don't re-create)
- `@/components/ui/Button` → Button, ButtonLink, buttonClass(variant: primary|secondary|ghost|accent|danger|light, size: sm|md|lg).
- `@/components/ui/SubmitButton` (useFormStatus). `@/components/ui/Field` → Field, Input, Textarea, Select, BotFields({startedAt}), FormMessage.
- `@/components/ui/Section` → SectionHeading({eyebrow,title,intro,action}), PageHero({eyebrow,title,intro,children,tone}), EmptyState({title,body,action,mascot}), Badge({tone}).
- `@/components/content/Cards` → NewsCard, EventCard, OpportunityCard, ProjectCard.
- `@/components/brand/Pattern` → BrandArt({name}) official pattern images, BrandPattern, BrandRule. `@/components/brand/Logo`.
- `@/components/mascot/Dazukhan` → Dazukhan({state,size}), DazukhanAvatar, MASCOT_NAME ("Дазухан", the council's official mascot).
- `@/components/home/Reveal` (scroll reveal), `@/components/map/DarkhanMap`.
- Forms: client component + `useActionState(serverAction, {})`; server actions in a `actions.ts` with `"use server"`,
  validate with Zod, return `{ error?, fieldErrors?, ok?, values? }`.

## Design language
Warm paper background (`bg-paper`, `bg-paper-2`), ink text (`text-ink`, `text-ink-2`, `text-ink-3`), brand colours
`blue`, `blue-deep`, `blue-night`, `sky`, `orange`, `green`, `purple`, `red`; AA-safe text variants `text-orange-ink`,
`text-green-ink`, `text-red-ink`. Display font class `font-display` (Montserrat; h1–h3 use it automatically).
Cards: `rounded-[var(--radius-card)] bg-white ring-1 ring-line`, hover lift. Container: `container-x`. Eyebrow: `eyebrow`.
Rich text: `prose-council`. Respect reduced motion. Accessible: labels, focus states, aria-live for async results.

## Database (key RPCs)
register_for_event(p_event) → 'confirmed'|'waitlisted'; cancel_event_registration(p_event); event_availability(p_event);
submit_feedback(p_secret,…) → tracking code; feedback_status(p_code); search_public(q, max_results);
admin_list_users, admin_set_role, admin_set_soum_scope, admin_create_account, admin_reset_password (super_admin + MFA);
password_change_required(), complete_password_change(). Server secret: `serverEnv().SUPABASE_RPC_SECRET` (`@/lib/env`).
Memberships with `soum_id = null` belong to the aimag-level council.
