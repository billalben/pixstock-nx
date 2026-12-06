import type { Metadata } from "next";
import GallerySkeleton from "@/components/ui/GallerySkeleton";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/config/site";
import CollectionListSkeleton from "@/features/collections/components/CollectionListSkeleton";
import BannerSection from "@/features/home/components/BannerSection";
import {
  FEATURED_COLLECTIONS_COUNT,
  FEATURED_PHOTOS_COUNT,
  FeaturedCollections,
  FeaturedPhotos,
  POPULAR_VIDEOS_COUNT,
  PopularVideos,
} from "@/features/home/components/HomeFeeds";
import HomeSection from "@/features/home/components/HomeSection";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
};

export default function HomePage() {
  return (
    <main className="flex-1 pt-3">
      <article>
        <BannerSection />

        <HomeSection
          id="featured"
          title="Featured photos"
          fallback={<GallerySkeleton count={FEATURED_PHOTOS_COUNT} />}
        >
          <FeaturedPhotos />
        </HomeSection>

        <HomeSection
          id="popular-video"
          title="Popular videos"
          fallback={<GallerySkeleton count={POPULAR_VIDEOS_COUNT} />}
        >
          <PopularVideos />
        </HomeSection>

        <HomeSection
          id="collection"
          title="Featured collections"
          fallback={
            <CollectionListSkeleton count={FEATURED_COLLECTIONS_COUNT} />
          }
        >
          <FeaturedCollections />
        </HomeSection>
      </article>
    </main>
  );
}
