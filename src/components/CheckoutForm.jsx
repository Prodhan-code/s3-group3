import { useState } from "react";
import { validateCheckout } from "../validation.js";

const MAHALLAHS = [
  "Ali",
  "Aminah",
  "Faruq",
  "Asiah",
  "Bilal",
  "Hafsa",
  "Uthman",
  "Zubair",
];

// Feature: Offline student orders · Owner: 2411147
function CheckoutForm({ defaultName = "", onPlaceOrder, busy = false }) {
  const [values, setValues] = useState({
    name: defaultName,
    mahallah: "",
    pickupTime: "",
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const foundErrors = validateCheckout(values);
    setErrors(foundErrors);

    if (Object.keys(foundErrors).length === 0 && !busy) {
      onPlaceOrder(values);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h3>Checkout</h3>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        name="name"
        value={values.name}
        onChange={handleChange}
        aria-invalid={Boolean(errors.name)}
      />
      {errors.name && <p className="field-error">{errors.name}</p>}

      <label htmlFor="mahallah">Mahallah</label>
      <select
        id="mahallah"
        name="mahallah"
        value={values.mahallah}
        onChange={handleChange}
        aria-invalid={Boolean(errors.mahallah)}
      >
        <option value="">Select…</option>
        {MAHALLAHS.map((mahallah) => (
          <option key={mahallah} value={mahallah}>
            {mahallah}
          </option>
        ))}
      </select>
      {errors.mahallah && <p className="field-error">{errors.mahallah}</p>}

      <label htmlFor="pickupTime">Pickup time</label>
      <input
        id="pickupTime"
        type="time"
        name="pickupTime"
        value={values.pickupTime}
        onChange={handleChange}
        aria-invalid={Boolean(errors.pickupTime)}
      />
      {errors.pickupTime && <p className="field-error">{errors.pickupTime}</p>}

      <button type="submit" className="btn" disabled={busy}>
        {busy ? "Saving order…" : "Place order"}
      </button>
    </form>
  );
}

export default CheckoutForm;
