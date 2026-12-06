"use client";

import { createPersistedStore } from "@/lib/create-store";
import type { PexelsPhoto, PexelsVideo } from "@/types/pexels";

export interface Favorites {
  photos: Record<number, PexelsPhoto>;
  videos: Record<number, PexelsVideo>;
}

export type FavoriteType = keyof Favorites;

const EMPTY: Favorites = { photos: {}, videos: {} };

export const favoritesStore = createPersistedStore<Favorites>({
  key: "favorites",
  initial: EMPTY,
  parse: (raw) => {
    const value = (raw ?? {}) as Partial<Favorites>;
    return { photos: value.photos ?? {}, videos: value.videos ?? {} };
  },
});

/** Removes the item if saved, otherwise saves `data` under `id`. */
export function toggleFavorite<K extends FavoriteType>(
  type: K,
  id: number,
  data?: Favorites[K][number],
) {
  favoritesStore.set((current) => {
    const bucket = { ...current[type] } as Record<number, unknown>;
    if (bucket[id]) delete bucket[id];
    else if (data) bucket[id] = data;
    return { ...current, [type]: bucket };
  });
}
