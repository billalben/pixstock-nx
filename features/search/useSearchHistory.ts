"use client";

import { useCallback } from "react";
import { createPersistedStore, useStore } from "@/lib/create-store";

const MAX_ITEMS = 5;

const historyStore = createPersistedStore<string[]>({
  key: "search_history",
  initial: [],
  parse: (raw) => {
    const items = (raw as { items?: unknown } | null)?.items;
    return Array.isArray(items)
      ? items.filter((item): item is string => typeof item === "string")
      : [];
  },
  serialize: (items) => ({ items }),
});

export function useSearchHistory() {
  const history = useStore(historyStore);

  const addToHistory = useCallback((query: string) => {
    historyStore.set((prev) =>
      [query, ...prev.filter((item) => item !== query)].slice(0, MAX_ITEMS),
    );
  }, []);

  return { history, addToHistory };
}
