import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToVendorOrders,
  updateOrderStatus,
  STATUSES,
} from "../services/orders.js";

function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(
    subscribeToVendorOrders,
    [ownerUid],
    [],
  );

  const active = orders.filter((order) => order.status !== "Collected");

  return (
    <div className="card">
      <h3>Incoming orders ({active.length})</h3>

      <ul className="cart-list">
        {active.map((order) => {
          const next = STATUSES[STATUSES.indexOf(order.status) + 1];
          const items = order.items ?? [];

          return (
            <li key={order.id} className="vendor-order">
              <div className="vendor-order-info">
                <p className="cart-name">
                  {order.studentName} · {order.pickupTime}
                </p>

                <p className="muted">
                  {items.map((item) => `${item.qty}× ${item.name}`).join(", ")}
                </p>

                {items.map((item, index) => {
                  const note = item.note?.trim();

                  return note ? (
                    <p
                      className="muted"
                      key={`${order.id}-note-${item.itemId ?? index}`}
                    >
                      {item.name}, Note: {note}
                    </p>
                  ) : null;
                })}
              </div>

              <div className="vendor-order-actions">
                <p className="tag">{order.status}</p>

                {next && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => updateOrderStatus(order.id, next)}
                  >
                    Mark {next}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default VendorOrders;
