// Feature: Allergen and Halal Info
// Owner: 2518745

import { ALLERGEN_OPTIONS, HALAL_OPTIONS } from "./allergenConstants.js";

function AllergenFormFields({ halal, allergens, onHalalChange, onAllergenToggle }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        <span>Halal Status</span>
        <select value={halal} onChange={(e) => onHalalChange(e.target.value)}>
          <option value="">-- Select Halal Status (optional) --</option>
          {HALAL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span style={{ display: "block", marginBottom: "0.35rem" }}>Allergens present:</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {ALLERGEN_OPTIONS.map((allergen) => (
            <label
              key={allergen}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", fontSize: "0.9rem" }}
            >
              <input
                type="checkbox"
                checked={allergens.includes(allergen)}
                onChange={() => onAllergenToggle(allergen)}
              />
              {allergen}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AllergenFormFields;