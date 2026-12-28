// Feature: Ratings and reviews · 2320619
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";

const time = (r) => r.createdAt?.seconds ?? Number.MAX_SAFE_INTEGER; // pending = newest

// Live list of one vendor's reviews. Works offline from the Firestore cache.
export function useVendorReviews(vendorId) {
  const [state, setState] = useState({
    reviews: null,
    fromCache: false,
    error: "",
  });

  useEffect(() => {
    if (!vendorId) return;
    const q = query(collection(db, "reviews"), where("vendorId", "==", vendorId));
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const reviews = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites, // still waiting on this phone
        }));
        reviews.sort((a, b) => time(b) - time(a));
        setState({ reviews, fromCache: snap.metadata.fromCache, error: "" });
      },
      (err) => {
        console.error("Vendor reviews failed:", err);
        setState((s) => ({ ...s, error: "Could not load reviews." }));
      },
    );
  }, [vendorId]);

  return state;
}