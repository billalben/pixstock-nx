"use client";

import { useStore } from "@/lib/create-store";
import {
  favoritesStore,
  toggleFavorite,
  type FavoriteType,
} from "@/features/favorites/store";

export function useFavorites() {
  const favorites = useStore(favoritesStore);

  return {
    favorites,
    isFavorite: (type: FavoriteType, id: number) =>
      Boolean(favorites[type][id]),
    toggleFavorite,
  };
}
