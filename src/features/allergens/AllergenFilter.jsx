// Feature: Allergen and Halal Info
// Owner: 2518745

import { ALLERGEN_OPTIONS } from "./allergenConstants.js";
import { useAllergensData } from "./useAllergenData.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";

function AllergenFilter({ excludedAllergens, onToggleAllergen, onClear }) {

  const allergenData = useAllergensData();
  const online = useOnlineStatus();
  const options = allergenData?.allergens ?? ALLERGEN_OPTIONS;

  return (
    <div className="card" style={{ marginBottom: "1rem", padding: "0.85rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
        <strong>Filter out allergens:</strong>
        {excludedAllergens.length > 0 && (
          <button type="button" className="link" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {options.map((allergen) => {
          const active = excludedAllergens.includes(allergen);
          return (
            <label
              key={allergen}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                padding: "0.25rem 0.6rem",
                borderRadius: "999px",
                border: "1px solid #cbd5e1",
                backgroundColor: active ? "#fef3c7" : "transparent",
                cursor: "pointer",
                fontSize: "0.9rem",
              }}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => onToggleAllergen(allergen)}
              />
              No {allergen}
            </label>
          );
        })}
      </div>
      {!online && (
        <p className="cache-note" style={{ marginTop: "0.5rem", marginBottom: 0 }}>
          {allergenData?.allergensHelp || "Offline: filtering saved menu items from your last visit."}
        </p>
      )}
    </div>
  );
}

export default AllergenFilter;