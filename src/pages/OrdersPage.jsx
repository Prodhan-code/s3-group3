import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import OrderStatus from "../components/OrderStatus.jsx";
import OrderActions from "../components/OrderActions.jsx";
import { useMyOrders } from "../hooks/useMyOrders.js";
import ReviewForm from "../features/ratings_reviews/ReviewForm.jsx";

function formatPlacedDate(createdAt) {
  if (!createdAt) return "Just now";

  const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);

  if (Number.isNaN(date.getTime())) return "Just now";

  return date.toLocaleString("en-MY", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function OrdersPage() {
  // Feature: Offline student orders
  // Owner: 2411147
  const { orders, loading, error, fromCache } = useMyOrders();
  const [syncError, setSyncError] = useState("");

  // Feature: Offline student orders
  // Owner: 2411147
  useEffect(() => {
    const savedError = sessionStorage.getItem("campuseats-order-sync-error");

    if (savedError) {
      setSyncError(savedError);
      sessionStorage.removeItem("campuseats-order-sync-error");
    }

    function handleSyncError(event) {
      setSyncError(event.detail);
    }

    window.addEventListener("campuseats-order-sync-error", handleSyncError);

    return () => {
      window.removeEventListener(
        "campuseats-order-sync-error",
        handleSyncError,
      );
    };
  }, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <main className="container">
      <h2 className="section-title">My orders</h2>

      {/* Feature: Offline student orders · Owner: 2411147 */}
      {fromCache && (
        <p className="cache-note" role="status">
          Showing orders saved on this device.
        </p>
      )}

      {syncError && (
        <p className="field-error" role="alert">
          {syncError}
        </p>
      )}

      {orders.length === 0 ? (
        <section className="card">
          <p className="muted">You haven’t placed any orders yet.</p>
          <Link to="/">Browse vendors</Link>
        </section>
      ) : (
        <ul className="order-list">
          {orders.map((order, orderIndex) => {
            const items = order.items ?? order.lines ?? [];

            return (
              <li className="card order-card" key={order.id}>
                <div className="order-heading">
                  <div>
                    <p className="muted order-label">
                      ORDER {orders.length - orderIndex}
                    </p>
                    <h3>{order.vendorName ?? "CampusEats order"}</h3>
                  </div>

                  <div>
                    <OrderStatus status={order.status ?? "Received"} />

                    {/* Feature: Offline student orders · Owner: 2411147 */}
                    {order.pending && (
                      <p className="pending-note" role="status">
                        Order saved on this device. Waiting to send.
                      </p>
                    )}

                    {order.status === "Received" && (
                      <OrderActions order={order} />
                    )}
                  </div>
                </div>

                <div className="order-details">
                  <p>
                    <span>Mahallah</span>
                    <strong>{order.mahallah ?? "—"}</strong>
                  </p>
                  <p>
                    <span>Pickup time</span>
                    <strong>{order.pickupTime ?? "—"}</strong>
                  </p>
                  <p>
                    <span>Placed</span>
                    <strong>
                      {formatPlacedDate(order.createdAt ?? order.placedAt)}
                    </strong>
                  </p>
                </div>

                <div>
                  <h4 className="order-items-title">Items</h4>
                  <ul className="order-items">
                    {items.map((item, itemIndex) => {
                      const name = item.name ?? item.item?.name ?? "Item";
                      const note = item.note ?? item.item?.note ?? "";

                      return (
                        <li
                          className="order-item"
                          key={
                            item.itemId ??
                            item.item?.id ??
                            `${order.id}-${itemIndex}`
                          }
                        >
                          <p>
                            {item.qty} × {name}
                          </p>

                          {note.trim() && (
                            <p className="muted order-note">
                              Special instructions: {note}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <p className="price order-total">
                  Total: RM {Number(order.total ?? 0).toFixed(2)}
                </p>

                <ReviewForm key={order.id} order={order} />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default OrdersPage;
