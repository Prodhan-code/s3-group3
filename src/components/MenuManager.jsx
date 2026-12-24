import { useState } from "react";
import { useSubscription } from "../hooks/useSubscription.js";
// Feature: Opening hours and sold out
// Owner: 2411147
import SoldOutToggle from "../features/opening_hours_sold_out/SoldOutToggle.jsx";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
// Feature: Allergen and Halal Info
// Owner: 2518745
import AllergenFormFields from "../features/allergens/AllergenFormFields.jsx";
import AllergenBadges from "../features/allergens/AllergenBadges.jsx";
import {
  subscribeToMenu,
  addMenuItem,
  deleteMenuItem,
} from "../services/vendors.js";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  category: "",
  photoUrl: "",
  halal: "",
  allergens: [],
};

// Feature: Offline menu updates · Owner: 2411147
function MenuManager({ vendorId }) {
  const { data: menu = [] } = useSubscription(subscribeToMenu, [vendorId], []);
  const online = useOnlineStatus();
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function handleChange(event) {
    setValues((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleAdd(event) {
    event.preventDefault();

    const price = Number(values.price);

    if (!values.name.trim() || !(price > 0)) {
      setError("Name and a price above 0 are required.");
      return;
    }

    setError("");
    setNotice("");

    try {
      const writePromise = addMenuItem(vendorId, {
        ...values,
        name: values.name.trim(),
        price,
        soldOut: false,
      });

      if (!online) {
        setValues(EMPTY);
        setNotice("Saved on this device. It will sync when you reconnect.");

        writePromise.catch((err) => {
          console.error("Menu item could not sync:", err);
          setNotice(`Could not sync the menu item: ${err.message}`);
        });

        return;
      }

      await writePromise;
      setValues(EMPTY);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleAllergenToggle(allergen) {
    setValues((previous) => {
      const exists = previous.allergens.includes(allergen);
      return {
        ...previous,
        allergens: exists
          ? previous.allergens.filter((a) => a !== allergen)
          : [...previous.allergens, allergen],
      };
    });
  }

  return (
    <div className="dash-grid">
      <ul className="card cart-list">
        {menu.map((item) => (
          <li key={item.id} className="cart-line">
            <div>
              <p className="cart-name">
                {item.name} · RM {Number(item.price).toFixed(2)}
              </p>
              <AllergenBadges item={item} />
            </div>

            <SoldOutToggle vendorId={vendorId} item={item} />

            <button
              type="button"
              className="link danger"
              onClick={() => deleteMenuItem(vendorId, item.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>

        {["name", "description", "price", "category", "photoUrl"].map(
          (field) => (
            <input
              key={field}
              name={field}
              placeholder={
                field === "photoUrl" ? "Photo link (optional)" : field
              }
              type={field === "price" ? "number" : "text"}
              value={values[field]}
              onChange={handleChange}
            />
          ),
        )}

        <AllergenFormFields
          halal={values.halal}
          allergens={values.allergens}
          onHalalChange={(halal) =>
            setValues((previous) => ({ ...previous, halal }))
          }
          onAllergenToggle={handleAllergenToggle}
        />

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="pending-note" role="status">
            {notice}
          </p>
        )}

        <button type="submit" className="btn">
          Add item
        </button>
      </form>
    </div>
  );
}

export default MenuManager;
