// components/HomeReviews.tsx — a few real reviews on the home page (hidden until there are some)
import Link from "next/link";
import { getHomeReviews } from "@/lib/reviews";
import Stars from "@/components/Stars";

export default async function HomeReviews() {
  const { reviews, summary } = await getHomeReviews(3);
  if (reviews.length === 0) return null;
  return (
    <section className="container section" aria-labelledby="home-reviews-h">
      <div className="section-head">
        <h2 id="home-reviews-h">What customers say</h2>
        <span className="reviews-summary"><Stars rating={summary.average} /> {summary.average.toFixed(1)} · {summary.count} review{summary.count > 1 ? "s" : ""}</span>
      </div>
      <div className="why-grid">
        {reviews.map((r) => (
          <figure key={r.id} className="why-card review">
            <Stars rating={r.rating} />
            {r.title && <strong>{r.title}</strong>}
            <blockquote>{r.body}</blockquote>
            <figcaption className="muted">{r.name}{r.verified ? " · Verified buyer" : ""}{r.product_title ? <> · <Link href={`/product/${r.product_id}`} className="text-link">{r.product_title}</Link></> : null}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
