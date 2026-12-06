import "server-only";
import { notFound } from "next/navigation";
import { isNotFound } from "@/lib/errors";

export type LoadResult<T> =
  { ok: true; data: T } | { ok: false; error: unknown };

/** Runs `load` and returns the data or the error, never throwing. */
export async function attempt<T>(
  load: () => Promise<T>,
): Promise<LoadResult<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    return { ok: false, error };
  }
}

/** Like `attempt`, but renders the 404 page when the resource doesn't exist. */
export async function loadOrNotFound<T>(
  load: () => Promise<T>,
): Promise<LoadResult<T>> {
  const result = await attempt(load);
  if (!result.ok && isNotFound(result.error)) notFound();
  return result;
}

/** Parses a numeric route id (photos, videos); 404s when it isn't one. */
export function parseMediaId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return id;
}
