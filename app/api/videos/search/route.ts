import { searchRoute } from "@/lib/api/route-helpers";
import { searchVideos } from "@/lib/pexels";

export const GET = searchRoute(searchVideos, { allowColor: false });
