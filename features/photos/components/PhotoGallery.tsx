"use client";

import PhotoCard from "@/features/photos/components/PhotoCard";
import { usePhotos } from "@/features/photos/queries";
import FilterBar from "@/features/search/components/FilterBar";
import { useSearchFilters } from "@/features/search/useSearchFilters";
import EmptyState from "@/components/ui/EmptyState";
import GallerySkeleton from "@/components/ui/GallerySkeleton";
import MasonryGrid from "@/components/ui/MasonryGrid";
import PaginatedList from "@/components/ui/PaginatedList";

export default function PhotoGallery({ query = "" }: { query?: string }) {
  const search = useSearchFilters(query);
  const photos = usePhotos({ query, filters: search.filters });

  return (
    <>
      {search.isSearching && (
        <FilterBar
          filters={search.filters}
          onChange={search.setFilter}
          onClearAll={search.clearFilters}
        />
      )}

      <PaginatedList
        query={photos}
        skeleton={<GallerySkeleton />}
        empty={
          search.hasFilters ? (
            <EmptyState
              action={{ label: "Clear filters", onClick: search.clearFilters }}
            >
              No photos match these filters.
            </EmptyState>
          ) : (
            <EmptyState>No photos found</EmptyState>
          )
        }
      >
        {(items) => (
          <MasonryGrid>
            {items.map((photo) => (
              <PhotoCard key={photo.id} photo={photo} lightboxItems={items} />
            ))}
          </MasonryGrid>
        )}
      </PaginatedList>
    </>
  );
}
