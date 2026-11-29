// components/ProductReviews.tsx — reviews on a product page
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getProductReviews, hasBought, summarize } from "@/lib/reviews";
import Stars from "@/components/Stars";
import ReviewForm from "@/components/ReviewForm";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

export default async function ProductReviews({ productId }: { productId: string }) {
  const [reviews, user] = await Promise.all([getProductReviews(productId), getUser()]);
  const { count, average } = summarize(reviews);
  const canReview = user ? await hasBought(user.id, productId) : false;
  return (
    <section className="reviews" id="reviews" aria-labelledby="reviews-h">
      <h2 id="reviews-h">Customer reviews</h2>
      {count > 0 ? (
        <p className="reviews-summary"><Stars rating={average} size={22} /> <strong>{average.toFixed(1)}</strong> out of 5 · {count} review{count > 1 ? "s" : ""}</p>
      ) : (
        <p className="muted">No reviews yet. {canReview ? "Be the first to share what you think." : "Customers who buy this can leave the first one."}</p>
      )}
      <ul className="review-list">
        {reviews.map((r) => (
          <li key={r.id} className="review">
            <div className="review-top"><Stars rating={r.rating} /> {r.verified && <span className="verified">Verified buyer</span>}</div>
            {r.title && <strong>{r.title}</strong>}
            {r.body && <p>{r.body}</p>}
            <p className="muted review-by">{r.name} · {when(r.created_at)}</p>
            {r.reply && <p className="review-reply"><strong>Nova Edge:</strong> {r.reply}</p>}
          </li>
        ))}
      </ul>
      {canReview && <div className="review-write"><h3>Write a review</h3><ReviewForm productId={productId} defaultName={(user?.user_metadata?.full_name as string | undefined) ?? ""} /></div>}
      {!user && <p className="muted"><Link href={`/login?next=/product/${productId}`} className="text-link">Log in</Link> to review something you&apos;ve bought.</p>}
    </section>
  );
}
