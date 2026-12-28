// Feature: Ratings and reviews · 2320619
import { useEffect, useState } from "react";

// Star labels ("Poor" ... "Excellent") are loaded over HTTP, so the service
// worker can cache them (my route in vite.config.js).
export function useRatingLabels() {
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    fetch("/data/ratings-reviews.json")
      .then((res) => res.json())
      .then((data) => setLabels(data.labels ?? []))
      .catch(() => setLabels([])); // offline and never loaded before
  }, []);

  return labels;
}