// 2416015 - Wired Feature 9 (Favourites) into HomePage
import { Link } from "react-router";
import { useVendors } from "../hooks/useVendors.js";
import { useVendor } from "../hooks/useVendor.js";
import { useAuth } from "../hooks/useAuth.js";
import { useCart } from "../hooks/useCart.js";
import { useFavourites } from "../features/favourites/useFavourites.js";
import FavouriteButton from "../features/favourites/FavouriteButton.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import VendorCard from "../components/VendorCard.jsx";

function TodaySpecialCard({ vendor, addToCart, uid, isFavourited }) {
  const { menu, loading, error } = useVendor(vendor.id);

  if (loading) {
    return <p className="muted">Loading {vendor.name} menu…</p>;
  }

  if (error) {
    return (
      <p className="field-error">
        Could not load {vendor.name} menu: {error}
      </p>
    );
  }

  const item =
    menu.find((menuItem) => menuItem.popular && menuItem.available) ??
    menu.find((menuItem) => menuItem.available);

  if (!item) return null;

  return (
    <article className="card">
      <div className="row" style={{ alignItems: "flex-start", gap: "0.5rem" }}>
        <h3 style={{ margin: 0 }}>{item.name}</h3>
        <FavouriteButton
          uid={uid}
          item={{
            ...item,
            shopId: vendor.id,
            shopName: vendor.name,
            // Feature: Offline student orders · Owner: 2411147
            vendorOwnerUid: vendor.ownerUid,
          }}
          isFavourited={isFavourited(item.id)}
        />
      </div>
      <p className="muted">{vendor.name}</p>
      <p className="muted">{item.description}</p>
      <p className="price">RM {Number(item.price).toFixed(2)}</p>

      <div className="special-actions">
        <Link to={`/vendor/${vendor.id}`}>View menu</Link>
        <button
          type="button"
          className="btn"
          onClick={() =>
            addToCart({
              ...item,
              vendorId: vendor.id,
              vendorName: vendor.name,
              // Feature: Offline student orders · Owner: 2411147
              vendorOwnerUid: vendor.ownerUid,
            })
          }
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}

function HomePage() {
  const { vendors, loading, error } = useVendors();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { uid, favourites, isFavourited } = useFavourites();

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );
  }

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "there";

  return (
    <main className="container">
      <div className="row" style={{ marginBottom: "0.5rem" }}>
        {user && (
          <h2 className="welcome-title" style={{ margin: 0 }}>
            Hi, {displayName} 👋
          </h2>
        )}
        <Link
          to="/favourites"
          className="btn btn-small"
          style={{
            textDecoration: "none",
            background: "#dc2626",
            color: "#fff",
          }}
        >
          ♥ Favourites ({favourites.length})
        </Link>
      </div>

      <section className="special-section">
        <h2 className="section-title">Today’s Special</h2>
        <div className="grid">
          {vendors.map((vendor) => (
            <TodaySpecialCard
              key={vendor.id}
              vendor={vendor}
              addToCart={addToCart}
              uid={uid}
              isFavourited={isFavourited}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">Choose a vendor</h2>

        {vendors.length === 0 ? (
          <p className="muted">No vendors found.</p>
        ) : (
          <div className="vendor-grid">
            {vendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default HomePage;
