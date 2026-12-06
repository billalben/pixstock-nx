"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  FILTER_KEYS,
  parseFilters,
  type FilterKey,
  type Filters,
} from "@/features/search/filters";

/**
 * Search filters stored in the URL (`?orientation=&size=&color=`).
 * The URL is the source of truth, so filters are shareable and survive
 * reloads; invalid values are ignored.
 */
export function useUrlFilters({
  allowColor = true,
}: { allowColor?: boolean } = {}): {
  filters: Filters;
  setFilter: (key: FilterKey, value: string) => void;
  clearFilters: () => void;
  hasFilters: boolean;
} {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { orientation, size, color } = parseFilters(searchParams, {
    allowColor,
  });
  const filters = useMemo(
    () => ({ orientation, size, color }),
    [orientation, size, color],
  );

  const replaceParams = useCallback(
    (update: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      update(params);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const setFilter = useCallback(
    (key: FilterKey, value: string) =>
      replaceParams((params) => {
        if (value) params.set(key, value);
        else params.delete(key);
      }),
    [replaceParams],
  );

  // Removes every filter key (including invalid values) in one navigation.
  const clearFilters = useCallback(
    () =>
      replaceParams((params) => {
        for (const key of FILTER_KEYS) params.delete(key);
      }),
    [replaceParams],
  );

  const hasFilters = Boolean(orientation || size || color);

  return { filters, setFilter, clearFilters, hasFilters };
}
