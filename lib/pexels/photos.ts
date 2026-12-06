import "server-only";
import { PER_PAGE, REVALIDATE } from "@/config/site";
import type { PexelsPhoto, PexelsPhotosResponse } from "@/types/pexels";
import { PEXELS_API_BASE, buildUrl, pexelsGet } from "@/lib/pexels/client";
import type { PageOptions, SearchOptions } from "@/lib/pexels/types";

export const searchPhotos = ({
  query,
  page = 1,
  perPage = PER_PAGE,
  filters = {},
}: SearchOptions) =>
  pexelsGet<PexelsPhotosResponse>(
    buildUrl(PEXELS_API_BASE, "/search", {
      query,
      page,
      per_page: perPage,
      orientation: filters.orientation,
      size: filters.size,
      color: filters.color,
    }),
    { revalidate: REVALIDATE.search, tag: "search-photos" },
  );

export const getCuratedPhotos = ({
  page = 1,
  perPage = PER_PAGE,
}: PageOptions = {}) =>
  pexelsGet<PexelsPhotosResponse>(
    buildUrl(PEXELS_API_BASE, "/curated", { page, per_page: perPage }),
    { revalidate: REVALIDATE.list, tag: "photos" },
  );

export const getPhotoDetail = (id: number) =>
  pexelsGet<PexelsPhoto>(buildUrl(PEXELS_API_BASE, `/photos/${id}`), {
    revalidate: REVALIDATE.detail,
    tag: `photo-${id}`,
  });
