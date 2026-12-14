// Feature: Ratings and reviews
// Owner: 2320619
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import "./ReviewForm.css";

// Overall rating badge for one vendor, e.g. "★ 4.3 (12 reviews)"
// Usage: <VendorRating vendorId={id} />
// The average is calculated here from the vendor's reviews. A query that only
// filters on vendorId needs no custom Firestore index.
export default function VendorRating({ vendorId }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    const q = query(collection(db, "reviews"), where("vendorId", "==", vendorId));
    getDocs(q)
      .then((snap) => {
        if (!active) return;
        const ratings = snap.docs.map((d) => Number(d.data().rating) || 0);
        const total = ratings.length;
        const avg = total ? ratings.reduce((a, b) => a + b, 0) / total : 0;
        setStats({ avg, total });
      })
      .catch((err) => console.error("Vendor rating failed:", err));
    return () => {
      active = false;
    };
  }, [vendorId]);

  if (!stats) return null;
  if (!stats.total) return <p className="muted">No reviews yet</p>;

  return (
    <p className="vendor-rating">
      ★ {stats.avg.toFixed(1)}{" "}
      <span className="muted">
        ({stats.total} review{stats.total > 1 ? "s" : ""})
      </span>
    </p>
  );
}