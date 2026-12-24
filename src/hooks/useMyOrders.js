import { useEffect, useState } from "react";
import { subscribeToMyOrders } from "../services/orders.js";
import { useAuth } from "./useAuth.js";

// Feature: Offline student orders
// Owner: 2411147
export function useMyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToMyOrders(
      user.uid,
      (data, metadata = {}) => {
        setOrders(data);
        setFromCache(Boolean(metadata.fromCache));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  return { orders, loading, error, fromCache };
}