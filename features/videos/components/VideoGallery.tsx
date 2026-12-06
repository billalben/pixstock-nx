"use client";

import VideoCard from "@/features/videos/components/VideoCard";
import { useVideos } from "@/features/videos/queries";
import FilterBar from "@/features/search/components/FilterBar";
import { useSearchFilters } from "@/features/search/useSearchFilters";
import EmptyState from "@/components/ui/EmptyState";
import GallerySkeleton from "@/components/ui/GallerySkeleton";
import MasonryGrid from "@/components/ui/MasonryGrid";
import PaginatedList from "@/components/ui/PaginatedList";

export default function VideoGallery({ query = "" }: { query?: string }) {
  const search = useSearchFilters(query, { allowColor: false });
  const videos = useVideos({ query, filters: search.filters });

  return (
    <>
      {search.isSearching && (
        <FilterBar
          filters={search.filters}
          onChange={search.setFilter}
          onClearAll={search.clearFilters}
          showColor={false}
        />
      )}

      <PaginatedList
        query={videos}
        skeleton={<GallerySkeleton />}
        empty={
          search.hasFilters ? (
            <EmptyState
              action={{ label: "Clear filters", onClick: search.clearFilters }}
            >
              No videos match these filters.
            </EmptyState>
          ) : (
            <EmptyState>No videos found</EmptyState>
          )
        }
      >
        {(items) => (
          <MasonryGrid>
            {items.map((video) => (
              <VideoCard key={video.id} video={video} lightboxItems={items} />
            ))}
          </MasonryGrid>
        )}
      </PaginatedList>
    </>
  );
}
