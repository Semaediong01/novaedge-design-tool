// app/admin/(panel)/pages/actions.ts — create, edit, publish and delete pages and blog posts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logAction } from "@/lib/audit";
import { SLUG_RE, slugify } from "@/lib/pages";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function refresh(slug?: string) {
  revalidatePath("/admin/pages");
  revalidatePath("/", "layout"); // the footer lists pages
  if (slug) { revalidatePath(`/p/${slug}`); revalidatePath(`/blog/${slug}`); }
  revalidatePath("/blog");
}

export async function savePage(formData: FormData) {
  const user = await requireAdmin();
  const supabase = await createClient();
  const id = String(formData.get("id") ?? "");
  const kind = formData.get("kind") === "post" ? "post" : "page";
  const fail = (msg: string) => redirect(`/admin/pages/${id && UUID.test(id) ? id : `new?kind=${kind}`}${id ? "?" : "&"}error=${encodeURIComponent(msg)}`);

  const title = String(formData.get("title") ?? "").trim().slice(0, 120);
  if (!title) fail("Give it a title.");
  const slug = slugify(String(formData.get("slug") ?? "") || title);
  if (!SLUG_RE.test(slug)) fail("The web address can only use letters, numbers and dashes.");
  const body = String(formData.get("body") ?? "").slice(0, 60000);
  const excerpt = String(formData.get("excerpt") ?? "").trim().slice(0, 300);
  const coverRaw = String(formData.get("cover_url") ?? "").trim();
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const cover_url = coverRaw && base && coverRaw.startsWith(base) && coverRaw.length < 700 ? coverRaw : null;
  const published = formData.get("published") === "on";
  const show_in_footer = kind === "page" && formData.get("show_in_footer") === "on";

  const { data: clash } = await supabase.from("pages").select("id").eq("slug", slug).maybeSingle();
  if (clash && clash.id !== id) fail("Another page or post already uses that web address.");

  if (id) {
    if (!UUID.test(id)) redirect("/admin/pages");
    const { data: cur } = await supabase.from("pages").select("published, published_at").eq("id", id).maybeSingle();
    const published_at = published ? (cur?.published_at ?? new Date().toISOString()) : cur?.published_at ?? null;
    const { error } = await supabase.from("pages").update({ title, slug, body, excerpt, cover_url, published, show_in_footer, published_at, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) fail("Couldn't save. Has the latest SQL been run in Supabase?");
    await logAction(user, "page.update", "pages", id, { slug, published });
    refresh(slug);
    redirect(`/admin/pages/${id}?saved=1`);
  }
  const { data, error } = await supabase
    .from("pages")
    .insert({ kind, title, slug, body, excerpt, cover_url, published, show_in_footer, published_at: published ? new Date().toISOString() : null })
    .select("id")
    .single();
  if (error || !data) fail("Couldn't save. Has the latest SQL been run in Supabase?");
  await logAction(user, "page.create", "pages", data!.id, { slug, kind });
  refresh(slug);
  redirect(`/admin/pages/${data!.id}?saved=1`);
}

export async function deletePage(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) redirect("/admin/pages");
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("slug, kind").eq("id", id).maybeSingle();
  await supabase.from("pages").delete().eq("id", id);
  await logAction(user, "page.delete", "pages", id, { slug: data?.slug });
  refresh(data?.slug);
  redirect(`/admin/pages?${data?.kind === "post" ? "kind=post&" : ""}saved=deleted`);
}
