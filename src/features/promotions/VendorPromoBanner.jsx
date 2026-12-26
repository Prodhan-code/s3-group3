// Feature: Promotions
// Owner: 2417377

import { useEffect, useState } from "react";
import { isPromoExpired, subscribeToVendorPromos } from "./promoService.js";
import { usePromotionsData } from "./usePromotionsData.js";

function VendorPromoBanner({ vendorId }) {
  const [promos, setPromos] = useState([]);
  const [fromCache, setFromCache] = useState(false);
  const featureData = usePromotionsData();

  useEffect(() => {
    if (!vendorId) return;
    return subscribeToVendorPromos(
      vendorId,
      (list, cached) => {
        setPromos(list);
        setFromCache(cached);
      },
      () => {},
    );
  }, [vendorId]);

  const activePromos = promos.filter((p) => p.active && !isPromoExpired(p));
  if (activePromos.length === 0) return null;

  return (
    <div
      className="card"
      style={{ marginBottom: "1rem", borderLeft: "4px solid var(--green)" }}
    >
      <strong>Active Promos</strong>
      {fromCache && (
        <p className="cache-note">Saved copy from your last connection.</p>
      )}
      <ul className="order-items" style={{ marginTop: "0.4rem" }}>
        {activePromos.map((promo) => {
          const label =
            promo.discountType === "percent"
              ? `${promo.discountValue}% off`
              : `RM ${Number(promo.discountValue).toFixed(2)} off`;
          const minText =
            Number(promo.minSpend) > 0
              ? ` (min spend RM ${Number(promo.minSpend).toFixed(2)})`
              : "";

          return (
            <li key={promo.id} style={{ padding: "0.25rem 0" }}>
              Use code <span className="tag">{promo.code}</span> for{" "}
              <strong>{label}</strong>
              {minText}
            </li>
          );
        })}
      </ul>
      {featureData?.promotionsHelp && (
        <p className="muted" style={{ marginTop: "0.4rem" }}>
          {featureData.promotionsHelp}
        </p>
      )}
    </div>
  );
}

export default VendorPromoBanner;