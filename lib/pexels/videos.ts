import "server-only";
import { PER_PAGE, REVALIDATE } from "@/config/site";
import type { PexelsVideo, PexelsVideosResponse } from "@/types/pexels";
import {
  PEXELS_VIDEOS_API_BASE,
  buildUrl,
  pexelsGet,
} from "@/lib/pexels/client";
import type { PageOptions, SearchOptions } from "@/lib/pexels/types";

/** Pexels has no color filter for videos, so `filters.color` is ignored. */
export const searchVideos = ({
  query,
  page = 1,
  perPage = PER_PAGE,
  filters = {},
}: SearchOptions) =>
  pexelsGet<PexelsVideosResponse>(
    buildUrl(PEXELS_VIDEOS_API_BASE, "/search", {
      query,
      page,
      per_page: perPage,
      orientation: filters.orientation,
      size: filters.size,
    }),
    { revalidate: REVALIDATE.search, tag: "search-videos" },
  );

export const getPopularVideos = ({
  page = 1,
  perPage = PER_PAGE,
}: PageOptions = {}) =>
  pexelsGet<PexelsVideosResponse>(
    buildUrl(PEXELS_VIDEOS_API_BASE, "/popular", { page, per_page: perPage }),
    { revalidate: REVALIDATE.list, tag: "videos" },
  );

export const getVideoDetail = (id: number) =>
  pexelsGet<PexelsVideo>(buildUrl(PEXELS_VIDEOS_API_BASE, `/videos/${id}`), {
    revalidate: REVALIDATE.detail,
    tag: `video-${id}`,
  });
