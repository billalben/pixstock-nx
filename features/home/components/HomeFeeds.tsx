import Link from "next/link";
import ErrorState from "@/components/ui/ErrorState";
import MasonryGrid from "@/components/ui/MasonryGrid";
import CollectionCard from "@/features/collections/components/CollectionCard";
import CollectionGrid from "@/features/collections/components/CollectionGrid";
import FeedPreview from "@/features/home/components/FeedPreview";
import PhotoCard from "@/features/photos/components/PhotoCard";
import VideoCard from "@/features/videos/components/VideoCard";
import { attempt } from "@/lib/load";
import {
  getCuratedPhotos,
  getFeaturedCollections,
  getPopularVideos,
} from "@/lib/pexels";

export const FEATURED_PHOTOS_COUNT = 10;
export const POPULAR_VIDEOS_COUNT = 16;
export const FEATURED_COLLECTIONS_COUNT = 18;

export async function FeaturedPhotos() {
  const result = await attempt(() =>
    getCuratedPhotos({ perPage: FEATURED_PHOTOS_COUNT }),
  );
  if (!result.ok) return <ErrorState error={result.error} />;

  const { photos } = result.data;
  return (
    <FeedPreview href="/photos">
      <MasonryGrid>
        {photos.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} lightboxItems={photos} />
        ))}
      </MasonryGrid>
    </FeedPreview>
  );
}

export async function PopularVideos() {
  const result = await attempt(() =>
    getPopularVideos({ perPage: POPULAR_VIDEOS_COUNT }),
  );
  if (!result.ok) return <ErrorState error={result.error} />;

  const { videos } = result.data;
  return (
    <FeedPreview href="/videos">
      <MasonryGrid>
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} lightboxItems={videos} />
        ))}
      </MasonryGrid>
    </FeedPreview>
  );
}

export async function FeaturedCollections() {
  const result = await attempt(() =>
    getFeaturedCollections({ perPage: FEATURED_COLLECTIONS_COUNT }),
  );
  if (!result.ok) return <ErrorState error={result.error} />;

  return (
    <>
      <CollectionGrid>
        {result.data.collections.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </CollectionGrid>
      <div className="mt-3 flex justify-center md:mt-6">
        <Link
          href="/collections"
          className="btn-primary flex h-10 items-center gap-2 rounded-full px-6 text-label-large"
        >
          More Collections
        </Link>
      </div>
    </>
  );
}
