// app/admin/(panel)/reviews/page.tsx — moderate reviews and add real feedback you've received
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Review } from "@/lib/reviews";
import Stars from "@/components/Stars";
import ConfirmButton from "../products/ConfirmButton";
import { addReview, deleteReview, replyToReview, setReviewStatus } from "./actions";

export const metadata = { title: "Reviews · Admin · Nova Edge" };
type Row = Review & { products: { title: string } | null };

export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const tab = ["pending", "published", "hidden"].includes(sp.tab ?? "") ? (sp.tab as string) : "pending";
  const supabase = await createClient();
  const [{ data }, { data: products }, { count: pendingCount }] = await Promise.all([
    supabase.from("reviews").select("*, products(title)").eq("status", tab).order("created_at", { ascending: false }).limit(100),
    supabase.from("products").select("id, title").order("title"),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const rows = (data ?? []) as Row[];
  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Reviews</h1>
          <p>Reviews from customers who bought a product wait here until you publish them. You can also add real feedback customers have sent you.</p>
        </div>
      </div>
      {sp.saved && <p className="form-ok" role="status">Saved.</p>}
      {sp.error && <p className="form-error" role="alert">{sp.error}</p>}
      <div className="option-row" role="tablist">
        <Link href="/admin/reviews?tab=pending" className={`chip${tab === "pending" ? " active" : ""}`}>Waiting{pendingCount ? ` (${pendingCount})` : ""}</Link>
        <Link href="/admin/reviews?tab=published" className={`chip${tab === "published" ? " active" : ""}`}>Published</Link>
        <Link href="/admin/reviews?tab=hidden" className={`chip${tab === "hidden" ? " active" : ""}`}>Hidden</Link>
      </div>
      {rows.length === 0 ? (
        <p className="empty-state">Nothing here.</p>
      ) : (
        <ul className="ad-list">
          {rows.map((r) => (
            <li key={r.id} className="ad-row" style={{ alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <Stars rating={r.rating} /> <strong>{r.title}</strong>
                <p style={{ margin: "0.3rem 0" }}>{r.body || <em className="muted">(no text)</em>}</p>
                <div className="muted">{r.name} · {r.products?.title ?? "whole store"} · {r.verified ? "verified buyer" : r.source === "admin" ? "added by you" : "customer"}</div>
                <form action={replyToReview} className="option-row" style={{ marginTop: "0.5rem" }}>
                  <input type="hidden" name="id" value={r.id} />
                  <input className="field" name="reply" defaultValue={r.reply} placeholder="Reply (shown under the review)" maxLength={600} />
                  <button type="submit" className="btn btn-ghost btn-xs">Save reply</button>
                </form>
              </div>
              <div className="ad-actions">
                {tab !== "published" && <form action={setReviewStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="published" /><button className="btn btn-xs">Publish</button></form>}
                {tab !== "hidden" && <form action={setReviewStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="hidden" /><button className="btn btn-ghost btn-xs">Hide</button></form>}
                <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><ConfirmButton message="Delete this review for good?" className="btn btn-ghost btn-xs">Delete</ConfirmButton></form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form action={addReview} className="ad-form" style={{ marginTop: "2rem" }}>
        <h2>Add feedback a customer sent you</h2>
        <p className="muted">For real messages from real customers (WhatsApp, Instagram, a note on delivery), with their OK to show it. Please use their words and their name. It shows as a review without the &quot;Verified buyer&quot; tag.</p>
        <label className="field-group"><span className="panel-label">Product</span>
          <select className="field" name="product_id" defaultValue="">
            <option value="">Whole store</option>
            {(products ?? []).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </label>
        <div className="option-row">
          <label className="field-group"><span className="panel-label">Customer name</span><input className="field" name="name" maxLength={60} required /></label>
          <label className="field-group"><span className="panel-label">Stars</span><input className="field" type="number" name="rating" min={1} max={5} defaultValue={5} style={{ width: "90px" }} /></label>
        </div>
        <label className="field-group"><span className="panel-label">Headline (optional)</span><input className="field" name="title" maxLength={100} /></label>
        <label className="field-group"><span className="panel-label">What they said</span><textarea className="field" name="body" rows={4} maxLength={1500} required /></label>
        <label className="option-row"><input type="checkbox" name="confirm" /> <span>This is real feedback from a customer who agreed to it being shown.</span></label>
        <div className="ad-actions"><button type="submit" className="btn">Add review</button></div>
      </form>
    </>
  );
}
