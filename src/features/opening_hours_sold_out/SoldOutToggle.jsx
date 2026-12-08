// Feature: Opening hours and sold out
// Owner: 2411147
import { useState } from "react";
import { isItemSoldOut, updateItemSoldOut } from "./featureService.js";

function SoldOutToggle({ vendorId, item }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(event) {
    const soldOut = event.target.checked;
    setError("");
    setSaving(true);

    try {
      await updateItemSoldOut(vendorId, item.id, soldOut);
    } catch (err) {
      setError(`Could not update item: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={isItemSoldOut(item)}
          onChange={handleChange}
          disabled={saving}
        />{" "}
        Sold out
      </label>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default SoldOutToggle;
