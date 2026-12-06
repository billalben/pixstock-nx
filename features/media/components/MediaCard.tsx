"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import FavoriteButton from "@/features/favorites/components/FavoriteButton";
import type { PexelsPhoto, PexelsVideo } from "@/types/pexels";

type Favorite =
  { type: "photos"; data: PexelsPhoto } | { type: "videos"; data: PexelsVideo };

interface MediaCardProps extends HTMLAttributes<HTMLDivElement> {
  width: number;
  height: number;
  /** Accessible label for the "open in lightbox" button. */
  label: string;
  onOpen: () => void;
  favorite: Favorite;
  /** Rendered over the card, outside the media frame (e.g. a play badge). */
  overlay?: ReactNode;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Masonry card shell shared by photos and videos: keeps the media's aspect
 * ratio, opens the lightbox on click and shows the favorite button.
 */
export default function MediaCard({
  width,
  height,
  label,
  onOpen,
  favorite,
  overlay,
  className = "",
  children,
  ...rest
}: MediaCardProps) {
  return (
    <div
      className={`card mb-2 break-inside-avoid md:mb-3 ${className}`}
      {...rest}
    >
      <figure
        className="relative w-full"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {children}
        <button
          type="button"
          onClick={onOpen}
          className="absolute inset-0 z-1 cursor-zoom-in"
          aria-label={label}
        />
      </figure>

      {overlay}

      <div className="card-favorite-bar absolute right-0 bottom-0 left-0 z-2 flex justify-end bg-linear-to-t from-black/75 to-transparent p-1.25">
        <FavoriteButton {...favorite} id={favorite.data.id} small />
      </div>
    </div>
  );
}
