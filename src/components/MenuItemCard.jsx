import { memo } from "react";
// Feature: Opening hours and sold out
// Owner: 2411147
import { isItemSoldOut } from "../features/opening_hours_sold_out/featureService.js";
// Feature: Allergen and Halal Info
// Owner: 2518745
import AllergenBadges from "../features/allergens/AllergenBadges.jsx";

function MenuItemCard({ item, onAdd }) {
  const soldOut = isItemSoldOut(item);

  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <AllergenBadges item={item} />
      <p className="price">RM {Number(item.price).toFixed(2)}</p>

      {soldOut && (
        <p className="status closed" role="status">
          Sold out
        </p>
      )}

      <button
        className="btn"
        type="button"
        disabled={soldOut}
        onClick={() => onAdd(item)}
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
    </article>
  );
}

export default memo(MenuItemCard);
