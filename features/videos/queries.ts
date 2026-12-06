"use client";

import type { Filters } from "@/features/search/filters";
import { usePaginatedQuery } from "@/lib/api/use-paginated-query";
import type { PexelsVideosResponse } from "@/types/pexels";

const getVideos = (page: PexelsVideosResponse) => page.videos;

/** Search results when `query` is set, otherwise popular videos. */
export function useVideos({
  query,
  filters,
}: {
  query: string;
  filters: Filters;
}) {
  return usePaginatedQuery({
    queryKey: ["videos", query, filters],
    path: query ? "/api/videos/search" : "/api/videos/popular",
    params: query
      ? { query, orientation: filters.orientation, size: filters.size }
      : undefined,
    getItems: getVideos,
  });
}
