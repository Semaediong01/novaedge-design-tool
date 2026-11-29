// app/admin/(panel)/reviews/actions.ts — approve, hide, reply to, delete and add reviews
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logAction } from "@/lib/audit";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const done = (qs: string): never => { revalidatePath("/", "layout"); revalidatePath("/admin/reviews"); return redirect(`/admin/reviews?${qs}`); };

export async function setReviewStatus(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!UUID.test(id) || !["published", "hidden", "pending"].includes(status)) redirect("/admin/reviews");
  const supabase = await createClient();
  await supabase.from("reviews").update({ status }).eq("id", id);
  await logAction(user, "review.status", "reviews", id, { status });
  done(`tab=${status === "published" ? "pending" : status}&saved=1`);
}

export async function replyToReview(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) redirect("/admin/reviews");
  const reply = String(formData.get("reply") ?? "").trim().slice(0, 600);
  const supabase = await createClient();
  await supabase.from("reviews").update({ reply }).eq("id", id);
  await logAction(user, "review.reply", "reviews", id);
  done("tab=published&saved=1");
}

export async function deleteReview(formData: FormData) {
  const user = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) redirect("/admin/reviews");
  const supabase = await createClient();
  await supabase.from("reviews").delete().eq("id", id);
  await logAction(user, "review.delete", "reviews", id);
  done("saved=1");
}

/** Add feedback a real customer sent you (WhatsApp, Instagram, a note...). It is shown as a review, without a "Verified buyer" tag. */
export async function addReview(formData: FormData) {
  const user = await requireAdmin();
  const productId = String(formData.get("product_id") ?? "");
  const name = String(formData.get("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  const rating = Math.round(Number(formData.get("rating")));
  const title = String(formData.get("title") ?? "").trim().slice(0, 100);
  const body = String(formData.get("body") ?? "").trim().slice(0, 1500);
  if (formData.get("confirm") !== "on") redirect("/admin/reviews?error=" + encodeURIComponent("Tick the box to confirm this is real feedback from a customer who agreed to it being shown."));
  if (!name || !body || !(rating >= 1 && rating <= 5)) redirect("/admin/reviews?error=" + encodeURIComponent("Add the customer's name, a rating and what they said."));
  const supabase = await createClient();
  const { error } = await supabase.from("reviews").insert({ product_id: UUID.test(productId) ? productId : null, name, rating, title, body, verified: false, source: "admin", status: "published" });
  if (error) redirect("/admin/reviews?error=" + encodeURIComponent("Couldn't save. Has the latest SQL been run in Supabase?"));
  await logAction(user, "review.add", "reviews", productId || "store", { name, rating });
  done("tab=published&saved=1");
}
