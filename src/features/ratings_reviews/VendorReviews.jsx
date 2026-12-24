// Feature: Ratings and reviews
// Owner: 2320619
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import VendorRating from "./VendorRating.jsx";
import "./ReviewForm.css";

// Dashboard section: overall rating + list of customer reviews
// Usage: <VendorReviews vendorId={vendor.id} />
export default function VendorReviews({ vendorId, title = "Customer reviews" }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const q = query(collection(db, "reviews"), where("vendorId", "==", vendorId));
    getDocs(q)
      .then((snap) => {
        if (!active) return;
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        // newest first (sorted here to avoid needing a Firestore index)
        list.sort(
          (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0),
        );
        setReviews(list);
      })
      .catch((err) => {
        console.error("Vendor reviews failed:", err);
        if (active) setError("Could not load reviews.");
      });
    return () => {
      active = false;
    };
  }, [vendorId]);

  return (
    <section className="card reviews-section" id="reviews">
      <h3>{title}</h3>
      <VendorRating vendorId={vendorId} />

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
          </li>
        ))}
      </ul>
    </section>
  );
}