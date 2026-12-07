import { useEffect, useState } from "react";

// Reusable hook for Firestore subscription functions.
export function useSubscription(subscribe, deps, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Wait until required values, such as a user ID, are available.
    if (deps.some((value) => value == null)) return;

    setLoading(true);

    const unsubscribe = subscribe(
      ...deps,
      (value) => {
        setData(value);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, deps);

  return { data, loading, error };
}
