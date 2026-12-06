"use client";

import { useState } from "react";
import { Image, Video, type LucideIcon } from "lucide-react";
import { useFavorites } from "@/features/favorites/useFavorites";
import type { FavoriteType } from "@/features/favorites/store";
import PhotoCard from "@/features/photos/components/PhotoCard";
import VideoCard from "@/features/videos/components/VideoCard";
import EmptyState from "@/components/ui/EmptyState";
import MasonryGrid from "@/components/ui/MasonryGrid";

const TABS: { type: FavoriteType; label: string; Icon: LucideIcon }[] = [
  { type: "photos", label: "Photos", Icon: Image },
  { type: "videos", label: "Videos", Icon: Video },
];

export default function FavoritesContent() {
  const { favorites } = useFavorites();
  const [tab, setTab] = useState<FavoriteType>("photos");

  const photos = Object.values(favorites.photos);
  const videos = Object.values(favorites.videos);
  const isEmpty = (tab === "photos" ? photos : videos).length === 0;

  return (
    <>
      {/* Segment toggle */}
      <div
        role="tablist"
        className="my-4 flex w-full overflow-hidden rounded-full border border-outline"
      >
        {TABS.map(({ type, label, Icon }, i) => (
          <button
            key={type}
            role="tab"
            aria-selected={tab === type}
            onClick={() => setTab(type)}
            className={`flex h-10 flex-1 items-center justify-center gap-2 px-3 text-label-large ${i > 0 ? "border-l border-outline" : ""} ${tab === type ? "bg-secondary-container text-on-secondary-container" : "text-on-surface"}`}
          >
            <Icon size={28} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {isEmpty ? (
        <EmptyState>No favorite {tab} yet</EmptyState>
      ) : (
        <MasonryGrid>
          {tab === "photos"
            ? photos.map((photo) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  lightboxItems={photos}
                />
              ))
            : videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  lightboxItems={videos}
                />
              ))}
        </MasonryGrid>
      )}
    </>
  );
}
