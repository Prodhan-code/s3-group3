// Feature: Opening hours and sold out
// Owner: 2411147
import { useState } from "react";
import { isItemSoldOut, updateItemSoldOut } from "./featureService.js";

function SoldOutToggle({ vendorId, item }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const soldOut = event.target.checked;
    setError("");
    setSaving(true);

    updateItemSoldOut(vendorId, item.id, soldOut)
      .catch((err) => {
        setError(`Could not update item: ${err.message}`);
      })
      .finally(() => {
        setSaving(false);
      });
  }

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={isItemSoldOut(item)}
          onChange={handleChange}
          disabled={saving || item.pending}
        />{" "}
        Sold out
      </label>

      {item.pending && (
        <p className="pending-note" role="status">
          Waiting to send.
        </p>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default SoldOutToggle;
