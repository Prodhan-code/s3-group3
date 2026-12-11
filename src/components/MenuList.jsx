import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
// Feature: Allergen and Halal Info
// Owner: 2518745
import { useState } from "react";
import AllergenFilter from "../features/allergens/AllergenFilter.jsx";
import { hasExcludedAllergen } from "../features/allergens/allergenConstants.js";

function MenuList({ items }) {
  const { addToCart } = useCart()
  const [excludedAllergens, setExcludedAllergens] = useState([]);

  function handleToggleAllergen(allergen) {
    setExcludedAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((a) => a !== allergen)
        : [...prev, allergen]
    );
  }

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }
const filteredItems = items.filter(
    (item) => !hasExcludedAllergen(item, excludedAllergens)
  );

  return (
    <div>
      <AllergenFilter
        excludedAllergens={excludedAllergens}
        onToggleAllergen={handleToggleAllergen}
        onClear={() => setExcludedAllergens([])}
      />

      {filteredItems.length === 0 ? (
        <p className="muted">No items match your selected allergen filters.</p>
      ) : (
        <div className="grid">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} onAdd={addToCart} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MenuList