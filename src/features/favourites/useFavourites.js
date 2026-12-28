// Features 9 : Favourites
// Owner: 2416015

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import {
  subscribeToFavourites,
  toggleFavouriteItem,
} from "./favouritesService.js";

export function useFavourites() {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState([]);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setFavourites([]);
      setFromCache(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToFavourites(
      user.uid,
      (items, meta = {}) => {
        setFavourites(items);
        setFromCache(Boolean(meta.fromCache));
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const favouriteIds = useMemo(
    () => new Set(favourites.map((fav) => String(fav.menuItemId || fav.id))),
    [favourites],
  );

  const isFavourited = (itemId) => favouriteIds.has(String(itemId));

  const toggleFavourite = (item) => {
    if (!user?.uid || !item?.id) return Promise.resolve();
    return toggleFavouriteItem(user.uid, item, isFavourited(item.id));
  };

  return {
    uid: user?.uid || null,
    favourites,
    fromCache,
    loading,
    isFavourited,
    toggleFavourite,
  };
}
