import "server-only";
import { PER_PAGE, REVALIDATE } from "@/config/site";
import type {
  PexelsCollectionDetailResponse,
  PexelsCollectionsResponse,
} from "@/types/pexels";
import { PEXELS_API_BASE, buildUrl, pexelsGet } from "@/lib/pexels/client";
import type { PageOptions } from "@/lib/pexels/types";

export const getFeaturedCollections = ({
  page = 1,
  perPage = PER_PAGE,
}: PageOptions = {}) =>
  pexelsGet<PexelsCollectionsResponse>(
    buildUrl(PEXELS_API_BASE, "/collections/featured", {
      page,
      per_page: perPage,
    }),
    { revalidate: REVALIDATE.list, tag: "collections" },
  );

export const getCollectionMedia = (
  id: string,
  { page = 1, perPage = PER_PAGE }: PageOptions = {},
) =>
  pexelsGet<PexelsCollectionDetailResponse>(
    buildUrl(PEXELS_API_BASE, `/collections/${encodeURIComponent(id)}`, {
      page,
      per_page: perPage,
      type: "photos,videos",
    }),
    { revalidate: REVALIDATE.list, tag: `collection-${id}` },
  );
