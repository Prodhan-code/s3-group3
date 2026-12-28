import { useEffect, useState } from "react";

// Feature: Allergen and halal info
// Owner: 2518745
export function useAllergensData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/data/allergens.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        setData(await response.json());
      } catch (error) {
        if (error.name !== "AbortError") setData(null);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return data;
}