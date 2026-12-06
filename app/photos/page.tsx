import type { Metadata } from "next";
import { Suspense } from "react";
import Page from "@/components/layout/Page";
import PhotoGallery from "@/features/photos/components/PhotoGallery";
import GallerySkeleton from "@/components/ui/GallerySkeleton";

export const metadata: Metadata = {
  title: "Photos",
  description: "Browse our curated collection of high-quality stock photos.",
};

export default async function PhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string }>;
}) {
  const { query = "" } = await searchParams;

  return (
    <Page title="Photos">
      <Suspense fallback={<GallerySkeleton />}>
        <PhotoGallery key={query} query={query} />
      </Suspense>
    </Page>
  );
}
