import type { Metadata } from "next";
import PhotoDetail from "@/features/photos/components/PhotoDetail";
import { getSimilarPhotos } from "@/features/photos/server";
import { DetailError } from "@/features/media/components/DetailLayout";
import { attempt, loadOrNotFound, parseMediaId } from "@/lib/load";
import { getCuratedPhotos, getPhotoDetail } from "@/lib/pexels";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const result = await attempt(() => getCuratedPhotos({ perPage: 12 }));
  return result.ok
    ? result.data.photos.map((photo) => ({ id: String(photo.id) }))
    : [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await attempt(async () =>
    getPhotoDetail(Number((await params).id)),
  );
  if (!result.ok) return { title: "Photo" };

  const photo = result.data;
  return {
    title: `${photo.alt || "Photo"} by ${photo.photographer}`,
    description: photo.alt || `Photo by ${photo.photographer}`,
  };
}

export default async function PhotoDetailPage({ params }: Props) {
  const id = parseMediaId((await params).id);

  const result = await loadOrNotFound(() => getPhotoDetail(id));
  if (!result.ok) return <DetailError error={result.error} />;

  const photo = result.data;
  return <PhotoDetail photo={photo} similar={await getSimilarPhotos(photo)} />;
}
