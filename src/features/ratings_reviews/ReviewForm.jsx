// Feature: Ratings and reviews
// Owner: 2320619

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase"; // src/firebase.js
import "./ReviewForm.css";

// Usage: <ReviewForm key={order.id} order={order} />
// order needs: { id, studentUid, vendorId, status }
export default function ReviewForm({ order }) {
  const [review, setReview] = useState(undefined); // undefined = loading
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canReview =
    order.status === "Collected" && order.studentUid === auth.currentUser?.uid;

  useEffect(() => {
    if (!canReview) return;
    getDoc(doc(db, "reviews", order.id))
      .then((snap) => setReview(snap.exists() ? snap.data() : null))
      .catch((err) => {
        console.error("Review load failed:", err);
        setError("Couldn't load your review. Refresh to try again.");
      });
  }, [order.id, canReview]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const data = {
      orderId: order.id,
      studentUid: auth.currentUser.uid,
      vendorId: order.vendorId,
      rating,
      comment: comment.trim(),
    };
    try {
      // Document ID = order ID, so each order can only have one review
      await setDoc(doc(db, "reviews", order.id), {
        ...data,
        createdAt: serverTimestamp(),
      });
      setReview(data);
    } catch {
      setError("Review not saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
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
        <p
          className="review-stars"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {"★".repeat(review.rating)}
          {"☆".repeat(5 - review.rating)}
        </p>
        <p className="review-comment">{review.comment}</p>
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
        <button
          className="review-submit"
          disabled={saving || !rating || !comment.trim()}
        >
          {saving ? "Posting..." : "Post review"}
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