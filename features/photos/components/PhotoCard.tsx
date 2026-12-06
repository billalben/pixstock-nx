"use client";

import MediaCard from "@/features/media/components/MediaCard";
import { openLightboxAt } from "@/features/lightbox/store";
import type { PexelsPhoto } from "@/types/pexels";

interface PhotoCardProps {
  photo: PexelsPhoto;
  /** Photos the lightbox can page through (defaults to just this one). */
  lightboxItems?: PexelsPhoto[];
}

export default function PhotoCard({ photo, lightboxItems }: PhotoCardProps) {
  const { width, height, src, alt, avg_color } = photo;

  return (
    <MediaCard
      width={width}
      height={height}
      label={`View ${alt || "photo"}`}
      onOpen={() => openLightboxAt("photo", photo, lightboxItems)}
      favorite={{ type: "photos", data: photo }}
      style={{ backgroundColor: avg_color }}
    >
      <img
        src={src.large}
        alt={alt}
        width={width}
        height={height}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </MediaCard>
  );
}
