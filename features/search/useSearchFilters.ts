"use client";

import type { Filters } from "@/features/search/filters";
import { useUrlFilters } from "@/features/search/useUrlFilters";

const NO_FILTERS: Filters = { orientation: "", size: "", color: "" };

/**
 * URL filters that only apply while searching: the curated/popular feeds
 * can't be filtered, so without a query the filters are ignored.
 */
export function useSearchFilters(
  query: string,
  options?: { allowColor?: boolean },
) {
  const urlFilters = useUrlFilters(options);
  const isSearching = Boolean(query);

  return {
    ...urlFilters,
    isSearching,
    filters: isSearching ? urlFilters.filters : NO_FILTERS,
    hasFilters: isSearching && urlFilters.hasFilters,
  };
}
