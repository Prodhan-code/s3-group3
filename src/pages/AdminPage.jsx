import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  subscribeToPendingVendors,
  approveVendor,
  rejectVendor,
} from "../services/vendors.js";
import { Loading } from "../components/Status.jsx";

function AdminPage() {
  const { data: pending, loading, error } = useSubscription(
    subscribeToPendingVendors,
    [],
    [],
  );
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  async function handleApprove(vendor) {
    setBusyId(vendor.id);
    setMessage("");

    try {
      await approveVendor(vendor);
      setMessage(`${vendor.name} approved.`);
    } catch (err) {
      setMessage(`Could not approve: ${err.message}`);
    } finally {
      setBusyId("");
    }
  }

  async function handleReject(vendor) {
    setBusyId(vendor.id);
    setMessage("");

    try {
      await rejectVendor(vendor);
      setMessage(`${vendor.name} rejected.`);
    } catch (err) {
      setMessage(`Could not reject: ${err.message}`);
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <main className="container">
        <p className="field-error" role="alert">
          Could not load applications: {error}
        </p>
      </main>
    );
  }

  return (
    <main className="container">
      <h2 className="section-title">Shop applications</h2>

      {message && <p role="status">{message}</p>}

      {pending.length === 0 ? (
        <p className="muted">No applications waiting.</p>
      ) : (
        <ul className="order-list">
          {pending.map((vendor) => (
            <li key={vendor.id} className="card row">
              <p className="cart-name">
                {vendor.name} · {vendor.location}
              </p>

              <button
                type="button"
                className="btn btn-small"
                onClick={() => handleApprove(vendor)}
                disabled={busyId === vendor.id}
              >
                Approve
              </button>

              <button
                type="button"
                className="btn btn-small"
                onClick={() => handleReject(vendor)}
                disabled={busyId === vendor.id}
              >
                Reject
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default AdminPage;