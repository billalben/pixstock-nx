import "server-only";
import type { NextRequest } from "next/server";
import { PER_PAGE } from "@/config/site";
import { parseFilters } from "@/features/search/filters";
import {
  PexelsError,
  type PageOptions,
  type SearchOptions,
} from "@/lib/pexels";

const MAX_PER_PAGE = 80;

type IdContext = { params: Promise<{ id: string }> };

function clampInt(
  raw: string | null,
  { min, max, fallback }: { min: number; max: number; fallback: number },
): number {
  const value = Number(raw);
  if (raw === null || !Number.isFinite(value)) return fallback;
  return Math.min(Math.max(Math.trunc(value), min), max);
}

export function parsePagination(
  searchParams: URLSearchParams,
): Required<PageOptions> {
  return {
    page: clampInt(searchParams.get("page"), {
      min: 1,
      max: Number.MAX_SAFE_INTEGER,
      fallback: 1,
    }),
    perPage: clampInt(searchParams.get("per_page"), {
      min: 1,
      max: MAX_PER_PAGE,
      fallback: PER_PAGE,
    }),
  };
}

export function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof PexelsError) {
    const init: ResponseInit = { status: error.status };
    if (error.status === 429 && error.retryAfter !== undefined) {
      init.headers = {
        "Retry-After": String(Math.ceil(error.retryAfter / 1000)),
      };
    }
    return Response.json({ error: error.message }, init);
  }

  return Response.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: 500 },
  );
}

async function respond(load: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await load());
  } catch (error) {
    return errorResponse(error);
  }
}

/** `GET ?page=&per_page=` → paginated Pexels list (curated, popular, featured). */
export function listRoute(fetcher: (options: PageOptions) => Promise<unknown>) {
  return (request: NextRequest) =>
    respond(() => fetcher(parsePagination(request.nextUrl.searchParams)));
}

/** `GET ?query=&page=&per_page=&orientation=&size=[&color=]` → Pexels search. */
export function searchRoute(
  fetcher: (options: SearchOptions) => Promise<unknown>,
  { allowColor = true }: { allowColor?: boolean } = {},
) {
  return (request: NextRequest) => {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get("query")?.trim();
    if (!query) return badRequest("Query parameter is required");

    return respond(() =>
      fetcher({
        query,
        ...parsePagination(searchParams),
        filters: parseFilters(searchParams, { allowColor }),
      }),
    );
  };
}

/** `GET /[id]` with a positive integer id (photos, videos). */
export function detailRoute(
  fetcher: (id: number) => Promise<unknown>,
  label: string,
) {
  return async (_request: NextRequest, { params }: IdContext) => {
    const id = Number((await params).id);
    if (!Number.isInteger(id) || id <= 0) {
      return badRequest(`Invalid ${label} ID`);
    }
    return respond(() => fetcher(id));
  };
}
