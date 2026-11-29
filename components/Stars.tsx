// components/Stars.tsx — five stars for a rating (read by screen readers as "4 out of 5")
export default function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const full = Math.round(rating);
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5`} style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= full ? "star on" : "star"} aria-hidden="true">★</span>
      ))}
    </span>
  );
}
