// lib/pages.ts — store pages (about, shipping...) and blog posts. Both live in the `pages` table.
import { createClient } from "@/lib/supabase/server";

export type SitePage = {
  id: string;
  kind: "page" | "post";
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  published: boolean;
  show_in_footer: boolean;
  sort_order: number;
  published_at: string | null;
  created_at: string;
};

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** One published page or post by address (kind keeps /p/ and /blog/ separate). Never throws. */
export async function getPublished(kind: "page" | "post", slug: string): Promise<SitePage | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("pages").select("*").eq("kind", kind).eq("slug", slug).eq("published", true).maybeSingle();
    return (data as SitePage | null) ?? null;
  } catch {
    return null;
  }
}

export async function listPublished(kind: "page" | "post", limit = 50): Promise<SitePage[]> {
  try {
    const supabase = await createClient();
    const q = supabase.from("pages").select("*").eq("kind", kind).eq("published", true);
    const { data } = await (kind === "post" ? q.order("published_at", { ascending: false }) : q.order("sort_order", { ascending: true })).limit(limit);
    return (data as SitePage[] | null) ?? [];
  } catch {
    return [];
  }
}
