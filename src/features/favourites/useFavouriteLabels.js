import { useEffect, useState } from "react";

// Feature-2416015: Favourites
export function useFavouriteLabels() {
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    fetch("/data/favourites.json")
      .then((res) => (res.ok ? res.json() : { labels: [] }))
      .then((data) => setLabels(Array.isArray(data.labels) ? data.labels : []))
      .catch(() => setLabels([]));
  }, []);

  return labels;
}
