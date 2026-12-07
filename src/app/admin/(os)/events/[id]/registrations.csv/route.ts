import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { formatDateTime, REGISTRATION_STATUS_LABELS } from "@/lib/format";
import { isUuid } from "../../../../_lib/server";
import { loadRegistrations } from "../../registrations-data";

export const dynamic = "force-dynamic";

/** Neutralises spreadsheet formula injection and quotes the value. */
function cell(value: string | number | null | undefined) {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(_req: Request, ctx: RouteContext<"/admin/events/[id]/registrations.csv">) {
  // Re-check staff + MFA here: route handlers are not covered by the (os) layout.
  const user = await checkStaff(MODULE_ACCESS.registrations);
  if (!user) return new Response("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
  const { id } = await ctx.params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  const result = await loadRegistrations(id);
  if (!result) return new Response("Not found", { status: 404 });

  const lines = [
    ["№", "Нэр", "Төлөв", "Бүртгүүлсэн", "Цуцалсан"].map(cell).join(","),
    ...result.rows.map((r, i) =>
      [i + 1, r.name ?? "", REGISTRATION_STATUS_LABELS[r.status], formatDateTime(r.created_at), r.cancelled_at ? formatDateTime(r.cancelled_at) : ""].map(cell).join(","),
    ),
  ];
  const body = "﻿" + lines.join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-${result.event.slug}.csv"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
