"use client";

import { usePaginatedQuery } from "@/lib/api/use-paginated-query";
import type { PexelsCollectionsResponse } from "@/types/pexels";

const getCollections = (page: PexelsCollectionsResponse) => page.collections;

export function useFeaturedCollections() {
  return usePaginatedQuery({
    queryKey: ["collections", "featured"],
    path: "/api/collections/featured",
    getItems: getCollections,
  });
}
