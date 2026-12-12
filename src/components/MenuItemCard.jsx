import { memo } from "react";
// Feature: Opening hours and sold out
// Owner: 2411147
import { isItemSoldOut } from "../features/opening_hours_sold_out/featureService.js";
// Feature: Allergen and Halal Info
// Owner: 2518745
import AllergenBadges from "../features/allergens/AllergenBadges.jsx";
// Feature: Favourites
// Owner: 2416015
import FavouriteButton from "../features/favourites/FavouriteButton.jsx";

function MenuItemCard({ item, onAdd, uid, isFavourited, shopId, shopName }) {
  const soldOut = isItemSoldOut(item);

  return (
    <article className="card menu-card" style={{ position: "relative" }}>
      {isFavourited && (
        <div
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            zIndex: 2,
          }}
        >
          <FavouriteButton
            uid={uid}
            item={{
              ...item,
              shopId: item.vendorId || shopId || "",
              shopName: item.vendorName || shopName || "",
            }}
            isFavourited={isFavourited(item.id)}
          />
        </div>
      )}

      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>

      <div className="row" style={{ alignItems: "flex-start", gap: "0.5rem" }}>
        <h3 style={{ margin: 0 }}>{item.name}</h3>
      </div>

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
