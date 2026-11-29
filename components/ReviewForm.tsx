// components/ReviewForm.tsx — star rating and a few words, for customers who bought the product
"use client";

import { useActionState, useState } from "react";
import { submitReview, type ReviewState } from "@/app/(store)/reviews/actions";

export default function ReviewForm({ productId, defaultName }: { productId: string; defaultName: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, { ok: false, message: "" });
  const [rating, setRating] = useState(0);
  if (state.ok) return <p className="signup-ok" role="status">{state.message}</p>;
  return (
    <form action={action} className="review-form">
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="star-pick" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= rating ? "star on" : "star"} onClick={() => setRating(n)}>★</button>
        ))}
      </div>
      <label className="field-group"><span className="panel-label">Name to show</span><input className="field" name="name" defaultValue={defaultName} maxLength={60} required /></label>
      <label className="field-group"><span className="panel-label">Headline (optional)</span><input className="field" name="title" maxLength={100} /></label>
      <label className="field-group"><span className="panel-label">Your review</span><textarea className="field" name="body" rows={4} maxLength={1500} placeholder="How is the fit, the print and the feel?" /></label>
      {state.message && <p className="signup-err" role="alert">{state.message}</p>}
      <button type="submit" className="btn" disabled={pending || rating === 0}>{pending ? "Sending…" : "Submit review"}</button>
    </form>
  );
}
