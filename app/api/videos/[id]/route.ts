import { detailRoute } from "@/lib/api/route-helpers";
import { getVideoDetail } from "@/lib/pexels";

export const GET = detailRoute(getVideoDetail, "video");
