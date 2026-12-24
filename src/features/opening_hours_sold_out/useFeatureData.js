import { useEffect, useState } from "react";

// Feature: Opening hours and sold out
// Owner: 2411147
export function useFeatureData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/data/opening-hours-sold-out.json", {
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
