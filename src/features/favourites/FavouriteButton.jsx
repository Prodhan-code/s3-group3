// Feature 9: Favourites
// 2416015

import React, { useState } from "react";
import { toggleFavouriteItem } from "./favouritesService";

export default function FavouriteButton({ uid, item, isFavourited }) {
  const [saving, setSaving] = useState(false);

  const handleToggle = async (e) => {
    e.stopPropagation(); // Prevents triggering parent card click if any
    if (!uid) {
      alert("Please sign in to save favourites.");
      return;
    }
    if (saving) return;

    try {
      setSaving(true);
      await toggleFavouriteItem(uid, item, isFavourited);
    } catch (err) {
      console.error("Error toggling favourite:", err);
      alert("Could not update favourite. Please check your permissions.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={saving}
      aria-label={isFavourited ? "Remove from favourites" : "Add to favourites"}
      title={isFavourited ? "Remove from favourites" : "Save to favourites"}
      style={{
        background: isFavourited ? "#fee2e2" : "#f3f4f6",
        color: isFavourited ? "#dc2626" : "#6b7280",
        border: isFavourited ? "1px solid #fca5a5" : "1px solid #d1d5db",
        borderRadius: "9999px",
        padding: "6px 10px",
        cursor: saving ? "wait" : "pointer",
        fontSize: "16px",
        lineHeight: 1,
        transition: "all 0.15s ease",
      }}
    >
      {isFavourited ? "♥" : "♡"}
    </button>
  );
}
