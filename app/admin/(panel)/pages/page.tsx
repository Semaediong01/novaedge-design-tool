// app/admin/(panel)/pages/page.tsx — pages (about, shipping...) and blog posts
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { SitePage } from "@/lib/pages";

export const metadata = { title: "Pages and blog · Admin · Nova Edge" };

export default async function AdminPages({ searchParams }: { searchParams: Promise<{ kind?: string; saved?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const kind = sp.kind === "post" ? "post" : "page";
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").eq("kind", kind).order(kind === "post" ? "created_at" : "sort_order", { ascending: kind !== "post" });
  const rows = (data as SitePage[] | null) ?? [];
  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Pages and blog</h1>
          <p>Info pages (about us, shipping, privacy...) and blog posts you can share on social media.</p>
        </div>
        <Link href={`/admin/pages/new?kind=${kind}`} className="btn">{kind === "post" ? "New post" : "New page"}</Link>
      </div>
      {sp.saved === "deleted" && <p className="form-ok" role="status">Deleted.</p>}
      <div className="option-row" role="tablist">
        <Link href="/admin/pages" className={`chip${kind === "page" ? " active" : ""}`}>Pages</Link>
        <Link href="/admin/pages?kind=post" className={`chip${kind === "post" ? " active" : ""}`}>Blog posts</Link>
      </div>
      {rows.length === 0 ? (
        <p className="empty-state">{kind === "post" ? "No posts yet. Write your first one." : "No pages yet."}</p>
      ) : (
        <ul className="ad-list">
          {rows.map((r) => (
            <li key={r.id} className="ad-row">
              <div>
                <strong>{r.title}</strong> <span className={`ad-badge ${r.published ? "ok" : ""}`}>{r.published ? "Published" : "Draft"}</span>
                <div className="muted">{kind === "post" ? `/blog/${r.slug}` : `/p/${r.slug}`}{r.show_in_footer ? " · in the footer" : ""}</div>
              </div>
              <div className="ad-actions">
                <Link href={`/admin/pages/${r.id}`} className="btn btn-ghost btn-xs">Edit</Link>
                {r.published && <Link href={kind === "post" ? `/blog/${r.slug}` : `/p/${r.slug}`} className="btn btn-ghost btn-xs" target="_blank">View</Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
