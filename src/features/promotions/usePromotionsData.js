import { useEffect, useState } from "react";

// Feature: Promotions
// Owner: 2417377
export function usePromotionsData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/data/promotions.json", {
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