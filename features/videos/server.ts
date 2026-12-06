import "server-only";
import { getPopularVideos, searchVideos } from "@/lib/pexels";
import { wordsFromVideoUrl } from "@/features/videos/video-title";
import type { PexelsVideo } from "@/types/pexels";

const SIMILAR_COUNT = 9;

/**
 * Videos matching the words in this video's slug, falling back to popular
 * videos (empty list if both fail).
 */
export async function getSimilarVideos(
  video: PexelsVideo,
): Promise<PexelsVideo[]> {
  const others = (list: PexelsVideo[]) =>
    list.filter((v) => v.id !== video.id).slice(0, SIMILAR_COUNT);
  const perPage = SIMILAR_COUNT + 3;

  const query = wordsFromVideoUrl(video.url);
  if (query) {
    try {
      const similar = others((await searchVideos({ query, perPage })).videos);
      if (similar.length > 0) return similar;
    } catch {
      // fall through to popular videos
    }
  }

  try {
    return others((await getPopularVideos({ perPage })).videos);
  } catch {
    return [];
  }
}
