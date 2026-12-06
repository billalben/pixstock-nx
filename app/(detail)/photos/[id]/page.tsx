import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCuratedPhotos,
  getPhotoDetail,
  searchPhotos,
  PexelsError,
} from "@/lib/pexels";
import PhotoCard from "@/features/photos/components/PhotoCard";
import MasonryGrid from "@/components/ui/MasonryGrid";
import AppBar from "@/components/layout/AppBar";
import DownloadMenu from "@/features/media/components/DownloadMenu";
import FavoriteButton from "@/features/favorites/components/FavoriteButton";
import FullscreenButton from "@/components/ui/FullscreenButton";
import ErrorState from "@/components/ui/ErrorState";
import { getFriendlyError } from "@/lib/errors";
import { toDownloadUrl } from "@/features/media/download";
import type { PexelsPhoto, PexelsPhotosResponse } from "@/types/pexels";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const { photos } = await getCuratedPhotos({ page: 1, perPage: 12 });
    return photos.map((photo) => ({ id: String(photo.id) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const photo = await getPhotoDetail(Number(id));
    return {
      title: `${photo.alt || "Photo"} by ${photo.photographer}`,
      description: photo.alt || `Photo by ${photo.photographer}`,
    };
  } catch {
    return { title: "Photo" };
  }
}

export default async function PhotoDetailPage({ params }: Props) {
  const { id } = await params;
  const photoId = Number(id);

  if (!photoId) notFound();

  let photo: PexelsPhoto | null = null;
  let loadError: unknown = null;
  let similar: PexelsPhotosResponse | null = null;

  try {
    photo = await getPhotoDetail(photoId);

    try {
      similar = await searchPhotos({
        query: photo.alt || "nature",
        perPage: 12,
      });
    } catch {
      similar = null;
    }
  } catch (error) {
    loadError = error;
  }

  if (!photo) {
    if (loadError instanceof PexelsError && loadError.status === 404) {
      notFound();
    }
    const status =
      loadError instanceof PexelsError ? loadError.status : undefined;
    return (
      <main className="flex-1 pt-16">
        <div className="container">
          <ErrorState {...getFriendlyError(status)} />
        </div>
      </main>
    );
  }

  const downloadName = (size: string) => `pixstock-${photo.id}-${size}.jpeg`;
  const downloads = [
    {
      label: "Original",
      url: toDownloadUrl(photo.src.original, downloadName("original")),
    },
    {
      label: "Large",
      url: toDownloadUrl(photo.src.large2x, downloadName("large")),
    },
    {
      label: "Medium",
      url: toDownloadUrl(photo.src.large, downloadName("medium")),
    },
    {
      label: "Small",
      url: toDownloadUrl(photo.src.medium, downloadName("small")),
    },
  ];

  const similarPhotos =
    similar?.photos.filter((p) => p.id !== photo.id).slice(0, 9) ?? [];

  return (
    <>
      <AppBar
        actions={
          <>
            <DownloadMenu downloads={downloads} />
            <FavoriteButton type="photos" id={photo.id} data={photo} />
          </>
        }
      />

      <main className="flex-1 pt-16">
        <div className="container xl:grid xl:max-w-360 xl:grid-cols-[1fr_minmax(0,1fr)] xl:items-start xl:gap-6">
          {/* Photo Preview */}
          <div className="detail-wrapper grid h-147 grid-rows-[1fr_max-content] place-items-center pt-4 md:pt-6 xl:sticky xl:top-19 xl:h-197">
            {/* Size container: the frame below fits the whole photo inside it. */}
            <div className="[container-type:size] mb-2 grid h-full w-full place-items-center xl:max-h-190">
              <div
                id="detail-media"
                className="relative overflow-hidden rounded-2xl bg-scrim"
                style={{
                  aspectRatio: `${photo.width} / ${photo.height}`,
                  width: `min(100cqw, calc(100cqh * ${photo.width / photo.height}))`,
                }}
              >
                <img
                  src={photo.src.large2x}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="block h-full w-full object-contain"
                  loading="eager"
                  fetchPriority="high"
                />
                <FullscreenButton
                  targetId="detail-media"
                  className="icon-btn absolute top-2 right-2 z-10 bg-black/40 text-white hover:bg-black/60"
                />
              </div>
            </div>
            <p className="text-center text-title-small">
              Photograph by{" "}
              <a
                href={photo.photographer_url}
                target="_blank"
                rel="noopener"
                className="inline text-primary hover:underline"
              >
                {photo.photographer}
              </a>
            </p>
          </div>

          {/* Detail Info & Similar */}
          <div>
            <h1 className="mt-8 mb-4 text-title-large md:text-headline-medium xl:mt-10">
              {photo.alt || "Photo Detail"}
            </h1>

            {similarPhotos.length > 0 && (
              <section>
                <h2 className="mb-3 text-title-large md:mb-5">
                  More like this
                </h2>
                <MasonryGrid>
                  {similarPhotos.map((p) => (
                    <PhotoCard
                      key={p.id}
                      photo={p}
                      lightboxItems={similarPhotos}
                    />
                  ))}
                </MasonryGrid>
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
