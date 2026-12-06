import type { Metadata } from "next";
import { Suspense } from "react";
import Page from "@/components/layout/Page";
import VideoGallery from "@/features/videos/components/VideoGallery";
import GallerySkeleton from "@/components/ui/GallerySkeleton";

export const metadata: Metadata = {
  title: "Videos",
  description: "Browse our curated collection of high-quality stock videos.",
};

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string }>;
}) {
  const { query = "" } = await searchParams;

  return (
    <Page title="Videos">
      <Suspense fallback={<GallerySkeleton />}>
        <VideoGallery key={query} query={query} />
      </Suspense>
    </Page>
  );
}
