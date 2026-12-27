import { useCallback, useEffect, useState } from "react";
import type { Place } from "./resolvePlace";

const KEY = "noma.places";

function load(): Place[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Place[]) : [];
  } catch {
    return [];
  }
}

export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(places));
    } catch {
      // storage unavailable; keep in memory only
    }
  }, [places]);

  const add = useCallback((place: Place) => {
    setPlaces((prev) =>
      prev.some((p) => p.url === place.url) ? prev : [place, ...prev],
    );
  }, []);

  const remove = useCallback((id: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { places, add, remove };
}
