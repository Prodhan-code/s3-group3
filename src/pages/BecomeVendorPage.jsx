import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useSubscription } from "../hooks/useSubscription.js";
import {
  applyAsVendor,
  resubmitVendorApplication,
  subscribeToMyVendor,
} from "../services/vendors.js";
import { Loading } from "../components/Status.jsx";

function BecomeVendorPage() {
  const { user } = useAuth();
  const { data: myVendor, loading } = useSubscription(subscribeToMyVendor, [
    user?.uid,
  ]);

  const [values, setValues] = useState({
    name: "",
    location: "",
    openHours: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (myVendor?.rejected) {
      setValues({
        name: myVendor.name ?? "",
        location: myVendor.location ?? "",
        openHours: myVendor.openHours ?? "",
      });
    }
  }, [myVendor]);

  if (loading) return <Loading />;

  if (myVendor && !myVendor.rejected) {
    if (myVendor.approved) {
      return (
        <p>
          Approved. Go to your <Link to="/dashboard">dashboard</Link>.
        </p>
      );
    }

    return <p className="muted">Your application is waiting for an admin.</p>;
  }

  function handleChange(event) {
    setValues((previousValues) => ({
      ...previousValues,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (Object.values(values).some((value) => value.trim() === "")) {
      setError("Fill in all three fields.");
      return;
    }

    try {
      if (myVendor?.rejected) {
        await resubmitVendorApplication(myVendor, values);
      } else {
        await applyAsVendor(user, values);
      }
    } catch (err) {
      setError(err.message || "Could not submit your application.");
    }
  }

  return (
    <main className="container">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>
          {myVendor?.rejected
            ? "Resubmit your shop application"
            : "Open a shop on CampusEats"}
        </h2>

        {myVendor?.rejected && (
          <p className="muted">
            Your previous application was rejected. You can update the details
            and submit it again.
          </p>
        )}

        <label htmlFor="name">Shop name</label>
        <input
          id="name"
          name="name"
          value={values.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          value={values.location}
          onChange={handleChange}
          required
        />

        <label htmlFor="openHours">Opening hours</label>
        <input
          id="openHours"
          name="openHours"
          value={values.openHours}
          onChange={handleChange}
          required
        />

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn">
          {myVendor?.rejected ? "Resubmit application" : "Apply"}
        </button>
      </form>
    </main>
  );
}

export default BecomeVendorPage;
