import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getAggregateFromServer,
  average,
  count,
} from "firebase/firestore";
import { db } from "../../firebase";
import "./ReviewForm.css";

// Overall rating badge for one vendor, e.g. "★ 4.3 (12 reviews)"
// Usage: <VendorRating vendorId={id} />
export default function VendorRating({ vendorId }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    const q = query(collection(db, "reviews"), where("vendorId", "==", vendorId));
    getAggregateFromServer(q, { avg: average("rating"), total: count() })
      .then((snap) => active && setStats(snap.data()))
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