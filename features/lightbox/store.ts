"use client";

import { createStore, useStore } from "@/lib/create-store";
import type { PexelsPhoto, PexelsVideo } from "@/types/pexels";

export type LightboxItem =
  { type: "photo"; data: PexelsPhoto } | { type: "video"; data: PexelsVideo };

export interface LightboxState {
  items: LightboxItem[];
  index: number;
}

const lightboxStore = createStore<LightboxState | null>({ initial: null });

export const useLightbox = () => useStore(lightboxStore);

export function openLightbox(items: LightboxItem[], index: number) {
  if (items.length === 0) return;
  lightboxStore.set({
    items,
    index: Math.min(Math.max(index, 0), items.length - 1),
  });
}

/** Opens `item`, letting the user page through `list` (defaults to just it). */
export function openLightboxAt(
  type: "photo",
  item: PexelsPhoto,
  list?: PexelsPhoto[],
): void;
export function openLightboxAt(
  type: "video",
  item: PexelsVideo,
  list?: PexelsVideo[],
): void;
export function openLightboxAt(
  type: LightboxItem["type"],
  item: PexelsPhoto | PexelsVideo,
  list?: (PexelsPhoto | PexelsVideo)[],
) {
  const all = list?.length ? list : [item];
  const items = all.map((data) => ({ type, data }) as LightboxItem);
  openLightbox(
    items,
    all.findIndex((entry) => entry.id === item.id),
  );
}

export function closeLightbox() {
  lightboxStore.set(null);
}

export function navigateLightbox(index: number) {
  lightboxStore.set((state) => (state ? { ...state, index } : state));
}
