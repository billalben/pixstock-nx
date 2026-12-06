"use client";

import type { Filters } from "@/features/search/filters";
import { usePaginatedQuery } from "@/lib/api/use-paginated-query";
import type { PexelsPhotosResponse } from "@/types/pexels";

const getPhotos = (page: PexelsPhotosResponse) => page.photos;

/** Search results when `query` is set, otherwise curated photos. */
export function usePhotos({
  query,
  filters,
}: {
  query: string;
  filters: Filters;
}) {
  return usePaginatedQuery({
    queryKey: ["photos", query, filters],
    path: query ? "/api/photos/search" : "/api/photos/curated",
    params: query ? { query, ...filters } : undefined,
    getItems: getPhotos,
  });
}
