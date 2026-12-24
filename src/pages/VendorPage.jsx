// 2416015 - Feature 9: Pass favourites state & vendor info to MenuList
import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import { useCart } from "../hooks/useCart.js";
import MenuList from "../components/MenuList.jsx";
import { useFavourites } from "../features/favourites/useFavourites.js";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import VendorPromoBanner from "../features/promotions/VendorPromoBanner.jsx";
import VendorRating from "../features/ratings_reviews/VendorRating.jsx";
import VendorReviews from "../features/ratings_reviews/VendorReviews.jsx";
// Feature: Opening hours and sold out
// Owner: 2411147
import { useFeatureData } from "../features/opening_hours_sold_out/useFeatureData.js";

function VendorPage() {
  // Feature: Opening hours and sold out
  // Owner: 2411147
  const { id } = useParams();
  const { vendor, menu, loading, error, fromCache } = useVendor(id);

  const { addToCart } = useCart();
  const { uid, isFavourited } = useFavourites();

  // Feature: Opening hours and sold out
  // Owner: 2411147
  const featureData = useFeatureData();

  if (loading) return <Loading />;

  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );
  }

  if (!vendor) {
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    );
  }

  // Feature: Offline student orders · Owner: 2411147
  const items = menu.map((item) => ({
    ...item,
    vendorId: id,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid,
  }));

  return (
    <main className="container">
      <section>
        <p>
          <Link to="/">← All vendors</Link>
        </p>

        <h2 className="section-title">{vendor.name}</h2>

        <p className="muted">
          {vendor.location} · {vendor.openHours}
        </p>

        {/* Feature: Opening hours and sold out · Owner: 2411147 */}
        {fromCache && (
          <p className="cache-note" role="status">
            Saved copy from your last visit.
          </p>
        )}

        {/* Feature: Opening hours and sold out · Owner: 2411147 */}
        {featureData?.availabilityHelp && (
          <p className="muted">{featureData.availabilityHelp}</p>
        )}

        <VendorRating vendorId={id} />

        <VendorPromoBanner vendorId={id} />

        <MenuList
          items={items}
          onAdd={addToCart}
          uid={uid}
          isFavourited={isFavourited}
          shopId={id}
          shopName={vendor.name}
        />

        <VendorReviews vendorId={id} title="Reviews" />
      </section>
    </main>
  );
}

export default VendorPage;
