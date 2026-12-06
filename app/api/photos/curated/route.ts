import { listRoute } from "@/lib/api/route-helpers";
import { getCuratedPhotos } from "@/lib/pexels";

export const GET = listRoute(getCuratedPhotos);
