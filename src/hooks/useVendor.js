import { useEffect, useState } from "react";
import { subscribeToVendor, subscribeToMenu } from "../services/vendors.js";

// Feature: Opening hours and sold out
// Owner: 2411147
export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined);
  const [menu, setMenu] = useState([]);
  const [vendorFromCache, setVendorFromCache] = useState(false);
  const [menuFromCache, setMenuFromCache] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Feature: Offline student orders · Owner: 2411147
    // Clear the previous shop before loading the requested shop.
    setVendor(undefined);
    setMenu([]);
    setVendorFromCache(false);
    setMenuFromCache(false);
    setError(null);

    if (!vendorId) return;

    const stopVendor = subscribeToVendor(
      vendorId,
      (data, metadata) => {
        setVendor(data);
        setVendorFromCache(Boolean(metadata?.fromCache));
      },
      (err) => setError(err.message),
    );

    const stopMenu = subscribeToMenu(
      vendorId,
      (data, metadata) => {
        setMenu(data);
        setMenuFromCache(Boolean(metadata?.fromCache));
      },
      (err) => setError(err.message),
    );

    return () => {
      stopVendor();
      stopMenu();
    };
  }, [vendorId]);

  return {
    vendor,
    menu,
    fromCache: vendorFromCache || menuFromCache,
    loading: vendor === undefined && !error,
    error,
  };
}
