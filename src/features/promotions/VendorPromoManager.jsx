// Feature: Promotions
// Owner: 2417377

import { useEffect, useState } from "react";
import {
  createPromo,
  deletePromo,
  isPromoExpired,
  subscribeToVendorPromos,
  togglePromoActive,
} from "./promoService.js";

function VendorPromoManager({ vendorId, vendorName, ownerUid }) {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [minSpend, setMinSpend] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!vendorId) return;

    const unsubscribe = subscribeToVendorPromos(
      vendorId,
      (list) => {
        setPromos(list);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [vendorId]);

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      await createPromo({
        vendorId,
        vendorName,
        ownerUid,
        code,
        discountType,
        discountValue,
        minSpend,
        expiresAt,
      });
      setCode("");
      setDiscountValue("");
      setMinSpend("");
      setExpiresAt("");
      setSuccess("Promo code created.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(promo) {
    setError("");
    try {
      await togglePromoActive(promo.id, !promo.active);
    } catch (err) {
      setError(`Could not update promo: ${err.message}`);
    }
  }

  async function handleDelete(promo) {
    if (!window.confirm(`Delete promo code "${promo.code}"?`)) return;
    setError("");
    try {
      await deletePromo(promo.id);
    } catch (err) {
      setError(`Could not delete promo: ${err.message}`);
    }
  }

  return (
    <section className="card" style={{ marginTop: "1rem" }}>
      <h3>Promotions &amp; Promo Codes</h3>
      <p className="muted">
        Create discount codes students can apply at checkout for {vendorName}.
      </p>

      <form className="form" onSubmit={handleCreate}>
        <label htmlFor="promo-code">Promo code</label>
        <input
          id="promo-code"
          type="text"
          placeholder="e.g. AUBASANI15"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          required
        />

        <label htmlFor="promo-type">Discount type</label>
        <select
          id="promo-type"
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value)}
        >
          <option value="percent">Percentage off (%)</option>
          <option value="fixed">Fixed amount off (RM)</option>
        </select>

        <label htmlFor="promo-value">
          {discountType === "percent" ? "Discount (%)" : "Discount amount (RM)"}
        </label>
        <input
          id="promo-value"
          type="number"
          step="0.01"
          min="0.01"
          placeholder={discountType === "percent" ? "15" : "2.00"}
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          required
        />

        <label htmlFor="promo-min">Minimum spend (RM, optional)</label>
        <input
          id="promo-min"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={minSpend}
          onChange={(e) => setMinSpend(e.target.value)}
        />

        <label htmlFor="promo-expiry">Expiry date (optional)</label>
        <input
          id="promo-expiry"
          type="date"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
        />

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="success-message" role="status">
            {success}
          </p>
        )}

        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Creating…" : "Create promo code"}
        </button>
      </form>

      <h4 style={{ marginTop: "1.25rem", marginBottom: "0.5rem" }}>
        Your promo codes
      </h4>

      {loading ? (
        <p className="muted">Loading promos…</p>
      ) : promos.length === 0 ? (
        <p className="muted">No promo codes created yet.</p>
      ) : (
        <ul className="order-items">
          {promos.map((promo) => {
            const expired = isPromoExpired(promo);
            const label =
              promo.discountType === "percent"
                ? `${promo.discountValue}% off`
                : `RM ${Number(promo.discountValue).toFixed(2)} off`;

            return (
              <li key={promo.id} className="order-item">
                <div className="row">
                  <div>
                    <span className="tag">{promo.code}</span>{" "}
                    <strong>{label}</strong>
                    <p className="muted">
                      Min spend: RM {Number(promo.minSpend || 0).toFixed(2)}
                      {promo.expiresAt ? ` · Expires: ${promo.expiresAt}` : ""}
                      {expired ? " (Expired)" : ""}
                    </p>
                  </div>

                  <div className="order-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-small"
                      onClick={() => handleToggle(promo)}
                    >
                      {promo.active ? "Pause" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="link danger"
                      onClick={() => handleDelete(promo)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default VendorPromoManager;