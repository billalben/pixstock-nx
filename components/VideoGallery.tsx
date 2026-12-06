"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import VideoCard from "@/components/VideoCard";
import MasonryGrid from "@/components/MasonryGrid";
import InfiniteScroll from "@/components/InfiniteScroll";
import FilterBar from "@/components/FilterBar";
import GallerySkeleton from "@/components/GallerySkeleton";
import ErrorState from "@/components/ErrorState";
import { getFriendlyError } from "@/lib/errors";
import { useUrlFilters } from "@/features/search/useUrlFilters";
import type { PexelsVideo } from "@/types/pexels";

interface VideoGalleryProps {
  initialQuery?: string;
}

export default function VideoGallery({ initialQuery = "" }: VideoGalleryProps) {
  const [videos, setVideos] = useState<PexelsVideo[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const initialQueryRef = useRef(initialQuery);
  const abortRef = useRef<AbortController | null>(null);

  const { filters, setFilter, clearFilters, hasFilters } = useUrlFilters({
    allowColor: false,
  });
  // Popular videos can't be filtered, so filters only apply to searches.
  const orientation = initialQuery ? filters.orientation : "";
  const size = initialQuery ? filters.size : "";

  const fetchVideos = useCallback(
    async (
      pageNum: number,
      query: string,
      ori: string,
      sz: string,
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

        const endpoint = query
          ? `/api/videos/search?${params}`
          : `/api/videos/popular?${params}`;

        const res = await fetch(endpoint, { signal: controller.signal });
        if (!res.ok) {
          setErrorStatus(res.status);
          setHasMore(false);
          return;
        }
        setErrorStatus(null);
        const data = await res.json();
        const newVideos = data.videos || [];

        setVideos((prev) => (reset ? newVideos : [...prev, ...newVideos]));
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
    setVideos([]);
    setHasMore(true);
    setErrorStatus(null);
    fetchVideos(1, initialQueryRef.current, orientation, size, true);
  }, [orientation, size, fetchVideos]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchVideos(nextPage, initialQuery, orientation, size);
  }, [page, loading, hasMore, initialQuery, orientation, size, fetchVideos]);

  const retry = useCallback(() => {
    setErrorStatus(null);
    setPage(1);
    setVideos([]);
    setHasMore(true);
    fetchVideos(1, initialQueryRef.current, orientation, size, true);
  }, [orientation, size, fetchVideos]);

  return (
    <>
      {initialQuery && (
        <FilterBar
          filters={filters}
          onChange={setFilter}
          onClearAll={clearFilters}
          showColor={false}
        />
      )}

      {initialLoading || (loading && videos.length === 0) ? (
        <GallerySkeleton />
      ) : errorStatus !== null && videos.length === 0 ? (
        <ErrorState {...getFriendlyError(errorStatus)} onRetry={retry} />
      ) : videos.length > 0 ? (
        <MasonryGrid>
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} lightboxItems={videos} />
          ))}
        </MasonryGrid>
      ) : (
        <div className="py-12 text-center text-body-large text-on-surface-variant">
          {initialQuery && hasFilters ? (
            <>
              <p>No videos match these filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-primary mx-auto mt-4"
              >
                Clear filters
              </button>
            </>
          ) : (
            "No videos found"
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
