"use client";

import type { ReactNode } from "react";
import ErrorState from "@/components/ui/ErrorState";
import InfiniteScroll from "@/components/ui/InfiniteScroll";
import { getFriendlyError, statusOf } from "@/lib/errors";
import type { PaginatedQuery } from "@/lib/api/use-paginated-query";

interface PaginatedListProps<TItem> {
  query: PaginatedQuery<TItem>;
  skeleton: ReactNode;
  empty: ReactNode;
  children: (items: TItem[]) => ReactNode;
}

/**
 * Renders the loading / error / empty / list states of an infinite query and
 * loads the next page when the user scrolls near the end.
 */
export default function PaginatedList<TItem>({
  query,
  skeleton,
  empty,
  children,
}: PaginatedListProps<TItem>) {
  const {
    data: items = [],
    isPending,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = query;

  if (isPending) return skeleton;

  if (error && items.length === 0) {
    return (
      <ErrorState
        {...getFriendlyError(statusOf(error))}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <>
      {items.length > 0 ? children(items) : empty}
      <InfiniteScroll
        hasMore={hasNextPage && !isFetchNextPageError}
        loading={isFetchingNextPage}
        onLoadMore={fetchNextPage}
      />
    </>
  );
}
