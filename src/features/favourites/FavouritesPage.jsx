// 2416015 - Feature 9: Favourites (Favourites Page)
import { useNavigate } from "react-router";
import { useFavourites } from "./useFavourites.js";
import { useCart } from "../../hooks/useCart.js";

export default function FavouritesPage() {
  const navigate = useNavigate();
  const { uid, favourites, fromCache, loading, toggleFavourite } =
    useFavourites();
  const { addToCart } = useCart();

  if (loading) {
    return (
      <main className="container">
        <p className="muted">Loading favourites…</p>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="row" style={{ marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }}>My Favourite Dishes ({favourites.length})</h2>
        <button
          type="button"
          className="btn btn-small btn-outline"
          style={{ marginTop: 0 }}
          onClick={() => navigate("/")}
        >
          ← Back to Menus
        </button>
      </div>

      {fromCache && (
        <p className="cache-note">Saved copy from your last visit.</p>
      )}

      {!uid ? (
        <p className="muted">Please sign in to view your saved dishes.</p>
      ) : favourites.length === 0 ? (
        <p className="muted">
          No favourite dishes yet. Tap the heart icon on any dish to save it
          here across all vendors.
        </p>
      ) : (
        <div className="grid">
          {favourites.map((fav) => (
            <article key={fav.id} className="card">
              <h3>{fav.name}</h3>
              {fav.pending && (
                <small className="pending-note">Waiting to send</small>
              )}
              <p className="muted">
                {fav.shopName || fav.vendorName || fav.shopId}
              </p>
              <p className="price">RM {Number(fav.price || 0).toFixed(2)}</p>

              <div
                className="special-actions"
                style={{ display: "flex", gap: "0.5rem" }}
              >
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    addToCart({
                      vendorOwnerUid: fav.vendorOwnerUid,
                      id: fav.menuItemId || fav.id,
                      vendorId: fav.shopId,
                      vendorName: fav.shopName,
                      name: fav.name,
                      price: fav.price,
                    })
                  }
                >
                  Add to cart
                </button>
                <button
                  type="button"
                  className="btn btn-small"
                  style={{
                    background: "#fee2e2",
                    color: "#dc2626",
                    border: "1px solid #fca5a5",
                  }}
                  onClick={() => toggleFavourite(fav)}
                >
                  ♥ Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
