import { useState } from "react";
import { Link, useNavigate } from "react-router";
import CartItem from "../components/CartItem.jsx";
import CheckoutForm from "../components/CheckoutForm.jsx";
import PromoCheckoutBox from "../features/promotions/PromoCheckoutBox.jsx";
import { computeDiscountForCart } from "../features/promotions/promoService.js";
import { useAuth } from "../hooks/useAuth.js";
import { useCart } from "../hooks/useCart.js";
import { placeOrders } from "../services/orders.js";

// Feature: Offline student orders · Owner: 2411147
function CartPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { cart, total, changeQty, removeFromCart, updateNote, clearCart } =
    useCart();

  const [appliedPromo, setAppliedPromo] = useState(null);
  const [error, setError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const discountResult = appliedPromo
    ? computeDiscountForCart(appliedPromo, cart)
    : null;
  const discountAmount = discountResult?.eligible
    ? discountResult.discountAmount
    : 0;
  const finalTotal = Math.max(
    0,
    Math.round((total - discountAmount) * 100) / 100,
  );

  async function handlePlaceOrder(details) {
    if (!user || placingOrder) return;

    setError("");
    setPlacingOrder(true);

    const activeDiscount =
      appliedPromo && discountResult?.eligible
        ? {
            promoId: appliedPromo.id,
            code: appliedPromo.code,
            vendorId: appliedPromo.vendorId,
            discountAmount,
          }
        : null;

    try {
      // Feature: Offline student orders · Owner: 2411147
      // Firestore queues the write locally; syncPromise reports a later server failure.
      const { syncPromise } = await placeOrders(
        user,
        cart,
        details,
        activeDiscount,
      );

      if (syncPromise) {
        syncPromise.catch((err) => {
          const message = `Order sync failed: ${err.message}`;

          try {
            sessionStorage.setItem("campuseats-order-sync-error", message);
          } catch {
            // The Orders page can still show the event while this app session is open.
          }

          window.dispatchEvent(
            new CustomEvent("campuseats-order-sync-error", {
              detail: message,
            }),
          );
        });
      }

      clearCart();
      setAppliedPromo(null);
      navigate("/orders");
    } catch (err) {
      setError(`Could not place the order: ${err.message}`);
    } finally {
      setPlacingOrder(false);
    }
  }

  if (cart.length === 0) {
    return (
      <main className="container">
        <p className="muted">
          Your cart is empty. <Link to="/">Browse vendors</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="cart-layout">
        <section className="card" aria-label="Shopping cart">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={`${line.item.vendorId ?? "no-vendor"}::${line.item.id}`}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
                onUpdateNote={updateNote}
              />
            ))}
          </ul>

          <PromoCheckoutBox
            cart={cart}
            appliedPromo={appliedPromo}
            discountResult={discountResult}
            onApplyPromo={setAppliedPromo}
            onRemovePromo={() => setAppliedPromo(null)}
          />

          {discountAmount > 0 && (
            <p
              className="muted"
              style={{ textAlign: "right", marginTop: "0.75rem" }}
            >
              Subtotal: RM {total.toFixed(2)} · Discount ({appliedPromo.code}):{" "}
              −RM {discountAmount.toFixed(2)}
            </p>
          )}

          <p className="cart-total">Total: RM {finalTotal.toFixed(2)}</p>
        </section>

        {authLoading ? (
          <section className="card">
            <p className="muted">Checking your sign-in…</p>
          </section>
        ) : user ? (
          <>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}

            <CheckoutForm
              defaultName={user.displayName ?? ""}
              onPlaceOrder={handlePlaceOrder}
              busy={placingOrder}
            />
          </>
        ) : (
          <section className="card">
            <h2>Checkout</h2>
            <p className="muted">
              Please <Link to="/login">log in</Link> to place your order.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}

export default CartPage;
