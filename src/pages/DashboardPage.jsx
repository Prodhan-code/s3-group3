// Feature: Opening hours and sold out
// Owner: 2411147
import { useFeatureData } from "../features/opening_hours_sold_out/useFeatureData.js";
import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useSubscription } from "../hooks/useSubscription.js";
import { subscribeToMyVendor, setVendorOpen } from "../services/vendors.js";
import VendorOrders from "../components/VendorOrders.jsx";
import MenuManager from "../components/MenuManager.jsx";
import { Loading } from "../components/Status.jsx";
import ShopHoursEditor from "../features/opening_hours_sold_out/ShopHoursEditor.jsx";
import VendorPromoManager from "../features/promotions/VendorPromoManager.jsx";
import VendorReviews from "../features/ratings_reviews/VendorReviews.jsx"; // 2320619 - Feature 7: Ratings and reviews

function DashboardPage() {
  const { user } = useAuth();

  // Feature: Opening hours and sold out
  // Owner: 2411147
  const {
    data: vendor,
    loading,
    error,
    fromCache,
  } = useSubscription(subscribeToMyVendor, [user?.uid]);

  const featureData = useFeatureData();
  const [message, setMessage] = useState("");
  const [openPending, setOpenPending] = useState(false);

  // Feature: Opening hours and sold out
  // Owner: 2411147
  function handleOpenChange(event) {
    setMessage("");
    setOpenPending(true);

    setVendorOpen(vendor.id, event.target.checked)
      .catch((err) => {
        setMessage(`Could not update shop status: ${err.message}`);
      })
      .finally(() => {
        setOpenPending(false);
      });
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <main className="container">
        <p className="field-error" role="alert">
          Could not load your shop: {error}
        </p>
      </main>
    );
  }

  if (!vendor) {
    return (
      <main className="container">
        <p className="muted">
          You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.
        </p>
      </main>
    );
  }

  return (
    <main className="container dashboard-page">
      <h2 className="section-title">{vendor.name} dashboard</h2>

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

      <section className="card">
        <label>
          <input
            type="checkbox"
            checked={Boolean(vendor.isOpen)}
            onChange={handleOpenChange}
          />{" "}
          Open now
        </label>

        {/* Feature: Opening hours and sold out · Owner: 2411147 */}
        {openPending && (
          <p className="pending-note" role="status">
            Waiting to send.
          </p>
        )}

        {message && (
          <p className="field-error" role="alert">
            {message}
          </p>
        )}
      </section>

      {/* Feature: Opening hours and sold out · Owner: 2411147 */}
      <ShopHoursEditor vendorId={vendor.id} openHours={vendor.openHours} />

      <VendorPromoManager
        vendorId={vendor.id}
        vendorName={vendor.name}
        ownerUid={user.uid}
      />

      <VendorOrders ownerUid={user.uid} />

      <MenuManager vendorId={vendor.id} />
      <VendorReviews vendorId={vendor.id} />
    </main>
  );
}

export default DashboardPage;
