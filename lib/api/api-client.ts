import { toQueryString, type QueryParams } from "@/lib/url";

/** A non-2xx response from one of our `/api/*` routes. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Browser-side GET to an `/api/*` route; throws `ApiError` on failure. */
export async function fetchJson<T>(
  path: string,
  params?: QueryParams,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(`${path}${toQueryString(params)}`, { signal });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new ApiError(
      body?.error ?? `Request failed (${res.status})`,
      res.status,
    );
  }
  return (await res.json()) as T;
}
