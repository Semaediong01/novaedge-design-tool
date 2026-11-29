// app/(store)/reviews/actions.ts — a customer writes a review (only for products they have bought)
"use server";

import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { hasBought } from "@/lib/reviews";

export type ReviewState = { ok: boolean; message: string };

export async function submitReview(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to write a review." };
  const productId = String(formData.get("product_id") ?? "");
  const rating = Math.round(Number(formData.get("rating")));
  const name = String(formData.get("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  const title = String(formData.get("title") ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
  const body = String(formData.get("body") ?? "").trim().slice(0, 1500);
  if (!/^[0-9a-f-]{36}$/i.test(productId)) return { ok: false, message: "Something went wrong. Reload the page and try again." };
  if (!(rating >= 1 && rating <= 5)) return { ok: false, message: "Choose a star rating." };
  if (!name) return { ok: false, message: "Add the name to show with your review." };
  if (!(await hasBought(user.id, productId))) return { ok: false, message: "Only customers who bought this product can review it." };

  const db = createServiceClient();
  const { error } = await db.from("reviews").insert({ product_id: productId, user_id: user.id, name, rating, title, body, verified: true, source: "customer", status: "pending" });
  if (error) {
    return { ok: false, message: error.code === "23505" ? "You've already reviewed this product. Thank you!" : "Couldn't save your review. Try again." };
  }
  revalidatePath(`/product/${productId}`);
  return { ok: true, message: "Thank you! Your review will appear once we've had a look at it." };
}
