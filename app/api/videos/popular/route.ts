import { listRoute } from "@/lib/api/route-helpers";
import { getPopularVideos } from "@/lib/pexels";

export const GET = listRoute(getPopularVideos);
