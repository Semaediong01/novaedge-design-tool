// lib/reviews.ts — real customer reviews (published ones only are shown to visitors)
import { createClient } from "@/lib/supabase/server";

export type Review = {
  id: string;
  product_id: string | null;
  name: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  source: "customer" | "admin";
  status: "pending" | "published" | "hidden";
  reply: string;
  created_at: string;
};

export type ReviewSummary = { count: number; average: number };
export const summarize = (rows: Pick<Review, "rating">[]): ReviewSummary => ({
  count: rows.length,
  average: rows.length ? Math.round((rows.reduce((s, r) => s + r.rating, 0) / rows.length) * 10) / 10 : 0,
});

/** Published reviews for one product, newest first. Never throws. */
export async function getProductReviews(productId: string): Promise<Review[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("reviews").select("*").eq("product_id", productId).eq("status", "published").order("created_at", { ascending: false }).limit(100);
    return (data as Review[] | null) ?? [];
  } catch {
    return [];
  }
}

/** The best published reviews from across the store, for the home page. */
export async function getHomeReviews(limit = 6): Promise<{ reviews: (Review & { product_title: string | null })[]; summary: ReviewSummary }> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("reviews").select("*, products(title)").eq("status", "published").order("rating", { ascending: false }).order("created_at", { ascending: false }).limit(60);
    const all = ((data ?? []) as (Review & { products: { title: string } | null })[]).map((r) => ({ ...r, product_title: r.products?.title ?? null }));
    return { reviews: all.filter((r) => r.body.trim()).slice(0, limit), summary: summarize(all) };
  } catch {
    return { reviews: [], summary: { count: 0, average: 0 } };
  }
}

/** True when this customer has a paid order that contains the product. */
export async function hasBought(userId: string, productId: string): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data: orders } = await supabase.from("orders").select("id").eq("user_id", userId).eq("payment_status", "paid");
    const ids = (orders ?? []).map((o) => o.id as string);
    if (ids.length === 0) return false;
    const { count } = await supabase.from("order_items").select("id", { count: "exact", head: true }).in("order_id", ids).eq("product_id", productId);
    return (count ?? 0) > 0;
  } catch {
    return false;
  }
}
