"use client";

import type { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { useFavorites } from "@/features/favorites/useFavorites";
import type { PexelsPhoto, PexelsVideo } from "@/types/pexels";

type FavoriteButtonProps = (
  | { type: "photos"; data?: PexelsPhoto }
  | { type: "videos"; data?: PexelsVideo }
) & {
  id: number;
  small?: boolean;
};

export default function FavoriteButton({
  type,
  id,
  data,
  small,
}: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(type, id);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    toggleFavorite(type, id, active ? undefined : data);
  };

  return (
    <button
      className={`icon-btn ${small ? "h-10! w-10! min-w-10!" : ""} ${active ? "active" : ""}`}
      onClick={handleClick}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
    >
      <Heart size={small ? 28 : 24} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
