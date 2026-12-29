export default function RatingStars({ rating }: { rating: number }) {
  const percent = Math.max(0, Math.min(100, rating * 20))
  return (
    <span className="rating-stars" aria-hidden="true"
      style={{ backgroundImage: `linear-gradient(90deg, #e99407 ${percent}%, #dde4ef ${percent}%)` }}>
      {'\u2605'.repeat(5)}
    </span>
  )
}
