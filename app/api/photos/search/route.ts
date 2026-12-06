import { searchRoute } from "@/lib/api/route-helpers";
import { searchPhotos } from "@/lib/pexels";

export const GET = searchRoute(searchPhotos);
