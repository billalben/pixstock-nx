"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import PhotoCard from "@/components/PhotoCard";
import MasonryGrid from "@/components/MasonryGrid";
import InfiniteScroll from "@/components/InfiniteScroll";
import FilterBar from "@/components/FilterBar";
import GallerySkeleton from "@/components/GallerySkeleton";
import ErrorState from "@/components/ErrorState";
import { getFriendlyError } from "@/lib/errors";
import { useUrlFilters } from "@/features/search/useUrlFilters";
import type { PexelsPhoto } from "@/types/pexels";

interface PhotoGalleryProps {
  initialQuery?: string;
}

export default function PhotoGallery({ initialQuery = "" }: PhotoGalleryProps) {
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const initialQueryRef = useRef(initialQuery);
  const abortRef = useRef<AbortController | null>(null);

  const { filters, setFilter, clearFilters, hasFilters } = useUrlFilters();
  // Curated photos can't be filtered, so filters only apply to searches.
  const orientation = initialQuery ? filters.orientation : "";
  const size = initialQuery ? filters.size : "";
  const color = initialQuery ? filters.color : "";

  const fetchPhotos = useCallback(
    async (
      pageNum: number,
      query: string,
      ori: string,
      sz: string,
      clr: string,
      reset = false,
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", String(pageNum));
        params.set("per_page", "30");
        if (query) params.set("query", query);
        if (ori) params.set("orientation", ori);
        if (sz) params.set("size", sz);
        if (clr) params.set("color", clr);

        const endpoint = query
          ? `/api/photos/search?${params}`
          : `/api/photos/curated?${params}`;

        const res = await fetch(endpoint, { signal: controller.signal });
        if (!res.ok) {
          setErrorStatus(res.status);
          setHasMore(false);
          return;
        }
        setErrorStatus(null);
        const data = await res.json();
        const newPhotos = data.photos || [];

        setPhotos((prev) => (reset ? newPhotos : [...prev, ...newPhotos]));
        setHasMore(Boolean(data.next_page));
      } catch (error) {
        if ((error as { name?: string } | null)?.name === "AbortError") return;
        setHasMore(false);
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
          setInitialLoading(false);
        }
      }
    },
    [],
  );

  // Fetch page 1 on mount and whenever the URL filters change.
  useEffect(() => {
    setPage(1);
    setPhotos([]);
    setHasMore(true);
    setErrorStatus(null);
    fetchPhotos(1, initialQueryRef.current, orientation, size, color, true);
  }, [orientation, size, color, fetchPhotos]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPhotos(nextPage, initialQuery, orientation, size, color);
  }, [
    page,
    loading,
    hasMore,
    initialQuery,
    orientation,
    size,
    color,
    fetchPhotos,
  ]);

  const retry = useCallback(() => {
    setErrorStatus(null);
    setPage(1);
    setPhotos([]);
    setHasMore(true);
    fetchPhotos(1, initialQueryRef.current, orientation, size, color, true);
  }, [orientation, size, color, fetchPhotos]);

  return (
    <>
      {initialQuery && (
        <FilterBar
          filters={filters}
          onChange={setFilter}
          onClearAll={clearFilters}
        />
      )}

      {initialLoading || (loading && photos.length === 0) ? (
        <GallerySkeleton />
      ) : errorStatus !== null && photos.length === 0 ? (
        <ErrorState {...getFriendlyError(errorStatus)} onRetry={retry} />
      ) : photos.length > 0 ? (
        <MasonryGrid>
          {photos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} lightboxItems={photos} />
          ))}
        </MasonryGrid>
      ) : (
        <div className="py-12 text-center text-body-large text-on-surface-variant">
          {initialQuery && hasFilters ? (
            <>
              <p>No photos match these filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-primary mx-auto mt-4"
              >
                Clear filters
              </button>
            </>
          ) : (
            "No photos found"
          )}
        </div>
      )}

      <InfiniteScroll
        hasMore={hasMore}
        loading={loading}
        onLoadMore={loadMore}
      />
    </>
  );
}
