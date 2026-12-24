import { useEffect, useState } from "react";

export function useSubscription(subscribe, deps, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);
  // Owner: 2411147

  useEffect(() => {
    if (deps.some((value) => value == null)) return;

    setLoading(true);
    setError(null);

    const unsubscribe = subscribe(
      ...deps,
      (value, metadata = {}) => {
        setData(value);
        setFromCache(Boolean(metadata.fromCache));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, deps);

  return { data, loading, error, fromCache };
}
