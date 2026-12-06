"use client";

import { useSyncExternalStore } from "react";

type Listener = () => void;
type Updater<T> = T | ((prev: T) => T);

export interface Store<T> {
  get: () => T;
  getServerSnapshot: () => T;
  set: (next: Updater<T>) => void;
  subscribe: (listener: Listener) => () => void;
}

interface StoreOptions<T> {
  /** Value used on the server and before `load` runs. */
  initial: T;
  /** Lazily reads the real value on the client (e.g. from localStorage). */
  load?: () => T;
  /** Called after every `set` (e.g. to persist). */
  onChange?: (value: T) => void;
  /** Called with a reload function while there is at least one listener. */
  onActive?: (reload: () => void) => () => void;
}

/** Minimal external store for `useSyncExternalStore`. */
export function createStore<T>({
  initial,
  load,
  onChange,
  onActive,
}: StoreOptions<T>): Store<T> {
  let snapshot: { value: T } | null = load ? null : { value: initial };
  const listeners = new Set<Listener>();
  let stopActive: (() => void) | undefined;

  const emit = () => listeners.forEach((listener) => listener());

  const get = () => {
    if (snapshot === null) snapshot = { value: load!() };
    return snapshot.value;
  };

  const reload = () => {
    snapshot = null;
    emit();
  };

  return {
    get,
    getServerSnapshot: () => initial,
    set(next) {
      const value =
        typeof next === "function" ? (next as (prev: T) => T)(get()) : next;
      snapshot = { value };
      onChange?.(value);
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) stopActive = onActive?.(reload);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stopActive?.();
      };
    },
  };
}

/**
 * Store persisted to localStorage under `key`, kept in sync across tabs.
 * Storage failures (quota, privacy mode) are ignored.
 */
export function createPersistedStore<T>({
  key,
  initial,
  parse,
  serialize = (value) => value,
}: {
  key: string;
  initial: T;
  /** Turns the stored JSON into a valid value (return `initial` if invalid). */
  parse: (raw: unknown) => T;
  serialize?: (value: T) => unknown;
}): Store<T> {
  return createStore({
    initial,
    load() {
      if (typeof window === "undefined") return initial;
      try {
        const raw = localStorage.getItem(key);
        return raw ? parse(JSON.parse(raw)) : initial;
      } catch {
        return initial;
      }
    },
    onChange(value) {
      try {
        localStorage.setItem(key, JSON.stringify(serialize(value)));
      } catch {
        // Ignore quota / privacy-mode failures.
      }
    },
    onActive(reload) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === key) reload();
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    },
  });
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(
    store.subscribe,
    store.get,
    store.getServerSnapshot,
  );
}
