import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase"; // adjust path to your firebase.js

// Usage: <ReviewForm key={order.id} order={order} />
// order needs: { id, studentUid, status }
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
  if (review === undefined) return <p>{error || "Loading review..."}</p>;
  if (review) {
    return (
      <p>
        Your review: {"★".repeat(review.rating)}
        {"☆".repeat(5 - review.rating)} {review.comment}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-pressed={rating === n}
            onClick={() => setRating(n)}
          >
            {n <= rating ? "★" : "☆"}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Short review"
        placeholder="How was your food?"
        maxLength={200}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <button disabled={saving || !rating || !comment.trim()}>
        {saving ? "Posting..." : "Post review"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}