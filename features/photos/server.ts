import "server-only";
import { searchPhotos } from "@/lib/pexels";
import type { PexelsPhoto } from "@/types/pexels";

const SIMILAR_COUNT = 9;

/** Photos matching this photo's alt text (empty list on failure). */
export async function getSimilarPhotos(
  photo: PexelsPhoto,
): Promise<PexelsPhoto[]> {
  try {
    const { photos } = await searchPhotos({
      query: photo.alt || "nature",
      perPage: SIMILAR_COUNT + 3,
    });
    return photos.filter((p) => p.id !== photo.id).slice(0, SIMILAR_COUNT);
  } catch {
    return [];
  }
}
