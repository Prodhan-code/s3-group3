import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import { useCart } from "../hooks/useCart.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import VendorPromoBanner from "../features/promotions/VendorPromoBanner.jsx";

function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const { addToCart } = useCart();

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

  const items = menu.map((item) => ({
    ...item,
    vendorId: id,
    vendorName: vendor.name,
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

        <VendorPromoBanner vendorId={id} />

        <MenuList items={items} onAdd={addToCart} />
      </section>
    </main>
  );
}

export default VendorPage;
