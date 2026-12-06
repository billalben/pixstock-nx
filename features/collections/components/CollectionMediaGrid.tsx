import MasonryGrid from "@/components/ui/MasonryGrid";
import PhotoCard from "@/features/photos/components/PhotoCard";
import VideoCard from "@/features/videos/components/VideoCard";
import type {
  CollectionMediaItem,
  PexelsPhoto,
  PexelsVideo,
} from "@/types/pexels";

type PhotoItem = Extract<CollectionMediaItem, { type: "Photo" }>;
type VideoItem = Extract<CollectionMediaItem, { type: "Video" }>;

const isPhoto = (item: CollectionMediaItem): item is PhotoItem =>
  item.type === "Photo";
const isVideo = (item: CollectionMediaItem): item is VideoItem =>
  item.type === "Video";

/** Mixed photo/video grid; the lightbox pages through items of the same type. */
export default function CollectionMediaGrid({
  media,
}: {
  media: CollectionMediaItem[];
}) {
  const photos: PexelsPhoto[] = media.filter(isPhoto);
  const videos: PexelsVideo[] = media.filter(isVideo);

  return (
    <MasonryGrid>
      {media.map((item) =>
        isPhoto(item) ? (
          <PhotoCard
            key={`photo-${item.id}`}
            photo={item}
            lightboxItems={photos}
          />
        ) : (
          <VideoCard
            key={`video-${item.id}`}
            video={item}
            lightboxItems={videos}
          />
        ),
      )}
    </MasonryGrid>
  );
}
