import { listRoute } from "@/lib/api/route-helpers";
import { getFeaturedCollections } from "@/lib/pexels";

export const GET = listRoute(getFeaturedCollections);
