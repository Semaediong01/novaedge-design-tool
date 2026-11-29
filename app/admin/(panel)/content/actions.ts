// app/admin/(panel)/content/actions.ts — edit the store wording (site_settings key "content")
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logAction } from "@/lib/audit";
import { DEFAULT_CONTENT, getSiteContent } from "@/lib/store-data";
import { TEXT_FIELDS, TEXT_KEYS } from "@/lib/content-fields";
import type { SiteContent } from "@/lib/types";

const text = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\s+/g, " ").trim();
const back = (flag: string, value = "1"): never => redirect(`/admin/content?${flag}=${encodeURIComponent(value)}`);

export async function saveContent(formData: FormData) {
  const user = await requireAdmin();

  const announcements: string[] = [];
  for (let i = 1; i <= 4; i++) {
    const line = text(formData.get(`announcement_${i}`));
    if (line.length > 80) back("error", `Announcement ${i} is too long (80 characters at most).`);
    if (line) announcements.push(line);
  }

  const before = await getSiteContent();
  const next: SiteContent = { ...before, announcements };
  for (const key of TEXT_KEYS) {
    if (!formData.has(key)) continue; // a field the form didn't send keeps its current wording
    const f = TEXT_FIELDS[key];
    const v = text(formData.get(key));
    if (f.required && !v) back("error", `${f.label} can't be empty.`);
    if (v.length > f.max) back("error", `${f.label} is too long (${f.max} characters at most).`);
    next[key] = v;
  }
  if (next.contact_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.contact_email)) back("error", "That contact email doesn't look right.");
  if (next.contact_phone && !/^[0-9+()\-\s]{6,30}$/.test(next.contact_phone)) back("error", "The phone number can only use digits, spaces, + and -.");
  if (next.instagram && /^https?:\/\//i.test(next.instagram) && !/^https:\/\/(www\.)?instagram\.com\//i.test(next.instagram)) {
    back("error", "Use your Instagram handle (like @novaedge) or an instagram.com link.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "content", value: { ...before, ...next }, updated_at: new Date().toISOString() });
  if (error) back("error", "Couldn't save. Try again.");

  const changed = (Object.keys(next) as (keyof SiteContent)[]).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(next[k]));
  await logAction(user, "content.update", "site_settings", "content", { changed });
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  back("saved");
}

export async function resetContent() {
  const user = await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "content", value: DEFAULT_CONTENT, updated_at: new Date().toISOString() });
  if (error) back("error", "Couldn't reset. Try again.");
  await logAction(user, "content.reset", "site_settings", "content");
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  back("reset");
}

/** Edit one line of store wording straight from the store page (used by the pencil buttons admins see). */
export async function saveContentField(key: string, value: string): Promise<{ ok: true; value: string } | { ok: false; error: string }> {
  const user = await requireAdmin();
  if (!(TEXT_KEYS as string[]).includes(key)) return { ok: false, error: "That text can't be edited here." };
  const f = TEXT_FIELDS[key as keyof typeof TEXT_FIELDS];
  const v = text(value);
  if (f.required && !v) return { ok: false, error: `${f.label} can't be empty.` };
  if (v.length > f.max) return { ok: false, error: `${f.label} is too long (${f.max} characters at most).` };
  const before = await getSiteContent();
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert({ key: "content", value: { ...before, [key]: v }, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: "Couldn't save. Try again." };
  await logAction(user, "content.update", "site_settings", "content", { changed: [key] });
  revalidatePath("/", "layout");
  revalidatePath("/admin/content");
  return { ok: true, value: v };
}
