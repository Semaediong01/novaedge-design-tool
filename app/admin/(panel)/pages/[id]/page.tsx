import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { SitePage } from "@/lib/pages";
import ConfirmButton from "../../products/ConfirmButton";
import PageForm from "../PageForm";
import { deletePage } from "../actions";

export const metadata = { title: "Edit page · Admin · Nova Edge" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as SitePage;
  return (
    <>
      <div className="ad-head"><h1>{p.kind === "post" ? "Edit blog post" : "Edit page"}</h1></div>
      {sp.saved && <p className="form-ok" role="status">Saved.</p>}
      {sp.error && <p className="form-error" role="alert">{sp.error}</p>}
      <PageForm initial={{ id: p.id, kind: p.kind, title: p.title, slug: p.slug, excerpt: p.excerpt, body: p.body, cover_url: p.cover_url, published: p.published, show_in_footer: p.show_in_footer }} />
      <form action={deletePage} style={{ marginTop: "1.5rem" }}>
        <input type="hidden" name="id" value={p.id} />
        <ConfirmButton message="Delete this for good?" className="btn btn-ghost btn-xs">Delete</ConfirmButton>
      </form>
    </>
  );
}
