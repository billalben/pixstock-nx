import "server-only";
import { cache } from "react";

export const PEXELS_API_BASE = "https://api.pexels.com/v1";
export const PEXELS_VIDEOS_API_BASE = "https://api.pexels.com/videos";

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 3;
const BASE_BACKOFF_MS = 300;
const MAX_RETRY_AFTER_MS = 10_000;

export class PexelsError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.name = "PexelsError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

interface FetchConfig {
  revalidate: number;
  tags: string[];
}

export type QueryParams = Record<string, string | number | undefined | null>;

/** Builds a Pexels URL, skipping empty params so "" means "not set". */
export function buildUrl(
  base: string,
  path: string,
  params: QueryParams = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return `${base}${path}${qs ? `?${qs}` : ""}`;
}

function getHeaders(): HeadersInit {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) {
    throw new Error("PEXELS_API_KEY environment variable is not set");
  }
  return { Authorization: apiKey };
}

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;

  const seconds = Number(header);
  if (Number.isFinite(seconds)) {
    return Math.max(0, seconds * 1000);
  }

  const date = Date.parse(header);
  if (!Number.isNaN(date)) {
    return Math.max(0, date - Date.now());
  }

  return undefined;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function backoffDelay(attempt: number): number {
  return BASE_BACKOFF_MS * 2 ** attempt + Math.random() * 100;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pexelsFetch<T>(url: string, config: FetchConfig): Promise<T> {
  const headers = getHeaders();

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const isLastAttempt = attempt === MAX_ATTEMPTS - 1;

    try {
      const res = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        next: { revalidate: config.revalidate, tags: config.tags },
      });

      if (res.ok) {
        return (await res.json()) as T;
      }

      const text = await res.text();
      const retryAfter = parseRetryAfter(res.headers.get("retry-after"));

      if (!isRetryableStatus(res.status) || isLastAttempt) {
        throw new PexelsError(
          `Pexels API error ${res.status}: ${text}`,
          res.status,
          retryAfter,
        );
      }

      const wait =
        retryAfter !== undefined
          ? Math.min(retryAfter, MAX_RETRY_AFTER_MS)
          : backoffDelay(attempt);
      await sleep(wait);
    } catch (error) {
      if (error instanceof PexelsError) {
        throw error;
      }

      if (isLastAttempt) {
        const timedOut =
          error instanceof Error &&
          (error.name === "TimeoutError" || error.name === "AbortError");
        throw new PexelsError(
          timedOut
            ? "Pexels API request timed out"
            : "Failed to reach the Pexels API",
          timedOut ? 504 : 502,
        );
      }

      await sleep(backoffDelay(attempt));
    }
  }

  throw new PexelsError("Pexels API request failed", 500);
}

/**
 * Memoized per request on primitive args (React `cache` compares arguments by
 * identity), so the page, `generateMetadata` and OG image share one request.
 */
const memoizedFetch = cache((url: string, revalidate: number, tag: string) =>
  pexelsFetch<unknown>(url, { revalidate, tags: [tag] }),
);

export function pexelsGet<T>(
  url: string,
  { revalidate, tag }: { revalidate: number; tag: string },
): Promise<T> {
  return memoizedFetch(url, revalidate, tag) as Promise<T>;
}
