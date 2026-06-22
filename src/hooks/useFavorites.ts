import { useCallback, useEffect, useState } from "react";
import { loadFavorites, saveFavorites } from "../lib/storage";

/** Favorite meal ids, persisted to localStorage. */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>(() => loadFavorites());

  useEffect(() => {
    saveFavorites(ids);
  }, [ids]);

  const toggle = useCallback((id: string) => {
    setIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  }, []);

  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);

  return { favorites: ids, toggle, isFavorite };
}
