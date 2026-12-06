import AppBar from "@/components/layout/AppBar";
import FullscreenButton from "@/components/ui/FullscreenButton";
import MasonryGrid from "@/components/ui/MasonryGrid";
import FavoriteButton from "@/features/favorites/components/FavoriteButton";
import DetailLayout, {
  CreditLink,
  DetailTitle,
  SimilarSection,
  fitAspect,
} from "@/features/media/components/DetailLayout";
import DownloadMenu from "@/features/media/components/DownloadMenu";
import PhotoCard from "@/features/photos/components/PhotoCard";
import { photoDownloads } from "@/features/photos/downloads";
import type { PexelsPhoto } from "@/types/pexels";

interface PhotoDetailProps {
  photo: PexelsPhoto;
  similar: PexelsPhoto[];
}

export default function PhotoDetail({ photo, similar }: PhotoDetailProps) {
  return (
    <DetailLayout
      header={
        <AppBar
          actions={
            <>
              <DownloadMenu downloads={photoDownloads(photo)} />
              <FavoriteButton type="photos" id={photo.id} data={photo} />
            </>
          }
        />
      }
      media={
        // Size container: the frame below fits the whole photo inside it.
        <div className="[container-type:size] mb-2 grid h-full w-full place-items-center xl:max-h-190">
          <div
            id="detail-media"
            className="relative overflow-hidden rounded-2xl bg-scrim"
            style={fitAspect(photo.width, photo.height)}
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
      }
      credit={
        <>
          Photograph by{" "}
          <CreditLink href={photo.photographer_url}>
            {photo.photographer}
          </CreditLink>
        </>
      }
    >
      <DetailTitle>{photo.alt || "Photo Detail"}</DetailTitle>

      <SimilarSection count={similar.length}>
        <MasonryGrid>
          {similar.map((p) => (
            <PhotoCard key={p.id} photo={p} lightboxItems={similar} />
          ))}
        </MasonryGrid>
      </SimilarSection>
    </DetailLayout>
  );
}
