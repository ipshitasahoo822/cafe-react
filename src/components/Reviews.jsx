import { reviews } from "../data/reviews.js";

function Stars({ rating }) {
  return (
    <p className="stars" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </p>
  );
}

export default function Reviews() {
  return (
    <section className="section reviews" id="reviews">
      <div className="container">
        <p className="eyebrow center">Reviews</p>
        <h2 className="center">What our guests say</h2>
        <div className="review-grid">
          {reviews.map(r => (
            <blockquote className="card" key={r.id}>
              <Stars rating={r.rating} />
              <p>{r.text}</p>
              <cite>- {r.name}</cite>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}