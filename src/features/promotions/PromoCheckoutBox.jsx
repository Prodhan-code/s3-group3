// Feature: Promotions
// Owner: 2417377

import { useState } from "react";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import { validateAndLookupPromo } from "./promoService.js";

function PromoCheckoutBox({
  cart,
  appliedPromo,
  discountResult,
  onApplyPromo,
  onRemovePromo,
}) {
  const online = useOnlineStatus();
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleApply(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const promo = await validateAndLookupPromo(codeInput, cart, { online });
      onApplyPromo(promo);
      setCodeInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        marginTop: "1rem",
        paddingTop: "0.75rem",
        borderTop: "1px solid #e4e7eb",
      }}
    >
      {appliedPromo ? (
        <div>
          <div className="row">
            <div>
              <span className="tag">{appliedPromo.code}</span>{" "}
              <span className="muted">({appliedPromo.vendorName})</span>
            </div>
            <button
              type="button"
              className="link danger"
              onClick={onRemovePromo}
            >
              Remove
            </button>
          </div>

          {discountResult?.eligible ? (
            <p className="success-message">
              Discount applied: −RM {discountResult.discountAmount.toFixed(2)}
            </p>
          ) : (
            <p className="field-error" role="alert">
              {discountResult?.reason}
            </p>
          )}
        </div>
      ) : (
        <form className="order-actions" onSubmit={handleApply}>
          <label htmlFor="checkout-promo" className="muted">
            Promo code
          </label>
          <input
            id="checkout-promo"
            type="text"
            placeholder="Enter code"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            style={{
              padding: "0.4rem 0.6rem",
              border: "1px solid #c5cbd3",
              borderRadius: "8px",
            }}
          />
          <button
            type="submit"
            className="btn btn-small"
            disabled={busy || !codeInput.trim()}
          >
            {busy ? "Checking…" : "Apply"}
          </button>
        </form>
      )}

      {!online && !appliedPromo && (
        <p className="muted" style={{ marginTop: "0.4rem" }}>
          Offline: checking saved promo codes on this device.
        </p>
      )}

      {error && (
        <p className="field-error" role="alert" style={{ marginTop: "0.4rem" }}>
          {error}
        </p>
      )}
    </div>
  );
}

export default PromoCheckoutBox;