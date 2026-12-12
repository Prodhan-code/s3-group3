// Feature: Allergen and Halal Info
// Owner: 2518745

export const HALAL_OPTIONS = [
  { value: "halal", label: "Halal Certified" },
  { value: "muslim-friendly", label: "Muslim-Friendly" },
  { value: "non-halal", label: "Non-Halal" },
];

export const ALLERGEN_OPTIONS = [
  "Nuts",
  "Dairy",
  "Eggs",
  "Seafood",
  "Gluten",
  "Soy",
];

export function hasExcludedAllergen(item, excludedAllergens) {
  if (!excludedAllergens || excludedAllergens.length === 0) return false;
  const itemAllergens = Array.isArray(item.allergens) ? item.allergens : [];
  return itemAllergens.some((allergen) => excludedAllergens.includes(allergen));
}