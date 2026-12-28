// Feature: Ratings and reviews
// Owner: 2320619
import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { useRatingLabels } from "./useRatingLabels.js";
import "./ReviewForm.css";

// Usage: <ReviewForm key={order.id} order={order} />
// order needs: { id, studentUid, vendorId, status }
export default function ReviewForm({ order }) {
  const [review, setReview] = useState(undefined); // undefined = loading
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const labels = useRatingLabels();

  const canReview =
    order.status === "Collected" && order.studentUid === auth.currentUser?.uid;

  // Live copy of my review: shows the saved copy offline, and a review written
  // offline appears at once (pending) before it reaches the server.
  useEffect(() => {
    if (!canReview) return;
    return onSnapshot(
      doc(db, "reviews", order.id),
      { includeMetadataChanges: true },
      (snap) =>
        setReview(
          snap.exists()
            ? { ...snap.data(), pending: snap.metadata.hasPendingWrites }
            : null,
        ),
      (err) => {
        console.error("Review load failed:", err);
        setError("Couldn't load your review. Refresh to try again.");
      },
    );
  }, [order.id, canReview]);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    // Do not await: offline, the write waits on this phone until reconnect.
    // The listener above shows the review at once as "Waiting to send".
    // Document ID = order ID, so each order can only have one review.
    setDoc(doc(db, "reviews", order.id), {
      orderId: order.id,
      studentUid: auth.currentUser.uid,
      vendorId: order.vendorId,
      rating,
      comment: comment.trim(),
      createdAt: serverTimestamp(),
    }).catch((err) => {
      console.error("Review not saved:", err);
      setError("Review was not saved (rejected). Please try again.");
    });
  }

  if (!canReview) return null;

  if (review === undefined) {
    return (
      <div className="review-box">
        <p className={error ? "review-error" : "muted"}>
          {error || "Loading review..."}
        </p>
      </div>
    );
  }

  if (review) {
    return (
      <div className="review-box">
        <p className="review-title">Your review</p>
        <p className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
          {"★".repeat(review.rating)}
          {"☆".repeat(5 - review.rating)}
        </p>
        <p className="review-comment">{review.comment}</p>
        {review.pending && (
          <small className="review-pending-note">Waiting to send</small>
        )}
      </div>
    );
  }

  return (
    <form className="review-box" onSubmit={handleSubmit}>
      <p className="review-title">How was your order?</p>

      <div className="review-star-row">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`review-star${n <= rating ? " is-on" : ""}`}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-pressed={rating === n}
            onClick={() => setRating(n)}
          >
            {n <= rating ? "★" : "☆"}
          </button>
        ))}
        {rating > 0 && labels[rating - 1] && (
          <span className="muted">{labels[rating - 1]}</span>
        )}
      </div>

      <textarea
        className="review-text"
        aria-label="Short review"
        placeholder="Write a short review..."
        maxLength={200}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <div className="review-footer">
        <span className="muted">{comment.length}/200</span>
        <button className="review-submit" disabled={!rating || !comment.trim()}>
          Post review
        </button>
      </div>

      {error && (
        <p className="review-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}