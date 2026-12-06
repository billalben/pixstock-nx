"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseFilters, type FilterKey, type Filters } from "@/lib/filters";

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

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  return { filters, setFilter };
}
