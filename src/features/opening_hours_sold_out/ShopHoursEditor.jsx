// Feature: Opening hours and sold out
// Owner: 2411147
import { useEffect, useState } from "react";
import { updateShopHours } from "./featureService.js";

function ShopHoursEditor({ vendorId, openHours }) {
  const [hours, setHours] = useState(openHours ?? "");
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setHours(openHours ?? "");
  }, [openHours]);

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const cleanedHours = hours.trim();

    if (!cleanedHours) {
      setError("Enter your shop's opening hours.");
      return;
    }

    setSaving(true);
    setPending(true);
    setMessage("Saving opening hours…");

    updateShopHours(vendorId, cleanedHours)
      .then(() => {
        setMessage("Opening hours updated.");
      })
      .catch((err) => {
        setMessage("");
        setError(`Could not update opening hours: ${err.message}`);
      })
      .finally(() => {
        setSaving(false);
        setPending(false);
      });
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>Opening hours</h3>

      <label htmlFor="shop-open-hours">Hours shown to students</label>
      <input
        id="shop-open-hours"
        name="openHours"
        type="text"
        value={hours}
        onChange={(event) => setHours(event.target.value)}
        placeholder="For example: 7:00 am - 10:00 pm"
        maxLength={80}
        required
      />

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {pending && (
        <p className="pending-note" role="status">
          Waiting to send.
        </p>
      )}

      {message && !pending && (
        <p className="muted" role="status">
          {message}
        </p>
      )}

      <button className="btn" type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save opening hours"}
      </button>
    </form>
  );
}

export default ShopHoursEditor;
