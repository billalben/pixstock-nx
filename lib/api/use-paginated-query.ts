"use client";

import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import { PER_PAGE } from "@/config/site";
import { fetchJson } from "@/lib/api/api-client";
import type { QueryParams } from "@/lib/url";

interface PexelsPage {
  page: number;
  next_page?: string;
}

interface Options<TPage extends PexelsPage, TItem> {
  queryKey: QueryKey;
  path: string;
  params?: QueryParams;
  /** Module-level (stable) function picking the items out of one page. */
  getItems: (page: TPage) => TItem[];
}

/** Infinite list backed by one of our paginated `/api/*` routes. */
export function usePaginatedQuery<TPage extends PexelsPage, TItem>({
  queryKey,
  path,
  params,
  getItems,
}: Options<TPage, TItem>) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      fetchJson<TPage>(
        path,
        { ...params, page: pageParam, per_page: PER_PAGE },
        signal,
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.next_page ? last.page + 1 : undefined),
    select: (data) => data.pages.flatMap(getItems),
  });
}

export type PaginatedQuery<TItem> = ReturnType<
  typeof usePaginatedQuery<PexelsPage, TItem>
>;
