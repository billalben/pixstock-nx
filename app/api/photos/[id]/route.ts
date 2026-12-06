import { detailRoute } from "@/lib/api/route-helpers";
import { getPhotoDetail } from "@/lib/pexels";

export const GET = detailRoute(getPhotoDetail, "photo");
