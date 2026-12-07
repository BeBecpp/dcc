"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkStaff } from "@/lib/auth/session";
import { MODULE_ACCESS } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import { DENIED, type ActionState } from "../../_lib/types";
import { checkbox, formObject, optHttps, optInt, optText, optUuid, parseWith, text } from "../../_lib/validation";
import { NOT_SAVED, dbError, isUuid, revalidate } from "../../_lib/server";

const Schema = z.object({
  id: optUuid,
  name: text(2, 160),
  url: optHttps,
  logo_path: optText(200).refine((v) => v === null || /^[a-z0-9/_.-]{3,200}$/.test(v), "Логоны зам буруу."),
  approved: checkbox,
  sort_order: optInt(-999, 999),
});

export async function savePartner(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.partners);
  if (!user) return DENIED;
  const parsed = parseWith(Schema, formObject(form));
  if (parsed.state) return parsed.state;
  const v = parsed.data;
  const row = { name: v.name, url: v.url, logo_path: v.logo_path, approved: v.approved, sort_order: v.sort_order ?? 0 };
  const supabase = await createClient();
  if (v.id) {
    const { data, error } = await supabase.from("partners").update(row).eq("id", v.id).select("id").maybeSingle();
    if (error) return dbError(error);
    if (!data) return NOT_SAVED;
  } else {
    const { error } = await supabase.from("partners").insert(row);
    if (error) return dbError(error);
  }
  revalidate("/", "/about", "/admin/partners");
  return { ok: true, message: v.approved ? "Хамтрагч хадгалагдаж, сайтад харагдана." : "Хамтрагч хадгалагдлаа (батлагдаагүй тул сайтад харагдахгүй)." };
}

export async function deletePartner(id: string): Promise<ActionState> {
  const user = await checkStaff(MODULE_ACCESS.partners);
  if (!user || !isUuid(id)) return DENIED;
  const supabase = await createClient();
  const { data, error } = await supabase.from("partners").delete().eq("id", id).select("id");
  if (error) return dbError(error);
  if (!data?.length) return NOT_SAVED;
  revalidate("/", "/about", "/admin/partners");
  redirect("/admin/partners?deleted=1");
}
