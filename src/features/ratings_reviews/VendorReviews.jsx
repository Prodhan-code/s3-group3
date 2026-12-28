// Feature: Ratings and reviews
// Owner: 2320619
import { useVendorReviews } from "./useVendorReviews.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import VendorRating from "./VendorRating.jsx";
import "./ReviewForm.css";

// Vendor page / dashboard section: overall rating + list of reviews
// Usage: <VendorReviews vendorId={id} title="Reviews" />
export default function VendorReviews({ vendorId, title = "Customer reviews" }) {
  const { reviews, fromCache, error } = useVendorReviews(vendorId);
  const online = useOnlineStatus();

  return (
    <section className="card reviews-section" id="reviews">
      <h3>{title}</h3>
      <VendorRating vendorId={vendorId} />

      {!online && fromCache && (
        <p className="review-cache-note">Saved copy from your last visit.</p>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!error && reviews === null && <p className="muted">Loading reviews...</p>}
      {reviews?.length === 0 && <p className="muted">No reviews yet.</p>}

      <ul className="review-list">
        {reviews?.map((r) => (
          <li className="review-item" key={r.id}>
            <p className="review-stars" aria-label={`${r.rating} out of 5 stars`}>
              {"★".repeat(r.rating)}
              {"☆".repeat(5 - r.rating)}
            </p>
            <p className="review-comment">{r.comment}</p>
            <p className="muted">
              {r.createdAt?.toDate?.().toLocaleDateString("en-MY", {
                dateStyle: "medium",
              })}
            </p>
            {r.pending && (
              <small className="review-pending-note">Waiting to send</small>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}