// Feature: Allergen and Halal Info
// Owner: 2518745

import { HALAL_OPTIONS } from "./allergenConstants.js";

function AllergenBadges({ item }) {
  const halalOption = HALAL_OPTIONS.find((opt) => opt.value === item.halal);
  const allergens = Array.isArray(item.allergens)
    ? item.allergens.map((a) => String(a).trim()).filter(Boolean)
    : [];

  if (!halalOption && allergens.length === 0) {
    return null;
  }

  return (
    <div
      className="dietary-badges"
      style={{display: "flex", flexWrap: "wrap", gap: "0.35rem", margin: "0.4rem 0"}}
    >
      {halalOption && (
        <span
          className="tag"
          style={{
            backgroundColor: item.halal === "non-halal" ? "#fee2e2" : "#dcfce7",
            color: item.halal === "non-halal" ? "#991b1b" : "#166534",
            fontWeight: 600,
          }}
        >
          {halalOption.label}
        </span>
      )}

      {allergens.map((allergen) => (
        <span
          key={allergen}
          className="tag"
          style={{
            backgroundColor: "#fef3c7",
            color: "#92400e",
          }}
        >
          Contains: {allergen}
        </span>
      ))}
    </div>
  );
}

export default AllergenBadges;