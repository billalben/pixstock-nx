import AppBar from "@/components/layout/AppBar";
import MasonryGrid from "@/components/ui/MasonryGrid";
import FavoriteButton from "@/features/favorites/components/FavoriteButton";
import DetailLayout, {
  CreditLink,
  DetailTitle,
  SimilarSection,
  fitAspect,
} from "@/features/media/components/DetailLayout";
import DownloadMenu from "@/features/media/components/DownloadMenu";
import VideoCard from "@/features/videos/components/VideoCard";
import VideoPlayer from "@/features/videos/components/VideoPlayer";
import { videoDownloads } from "@/features/videos/video-files";
import { titleFromVideoUrl } from "@/features/videos/video-title";
import { formatDuration } from "@/lib/format";
import type { PexelsVideo, PexelsVideoFile } from "@/types/pexels";

interface VideoDetailProps {
  video: PexelsVideo;
  /** The file to play and offer as the default download. */
  file: PexelsVideoFile;
  similar: PexelsVideo[];
}

export default function VideoDetail({
  video,
  file,
  similar,
}: VideoDetailProps) {
  const duration = formatDuration(video.duration);

  return (
    <DetailLayout
      header={
        <AppBar
          actions={
            <>
              <DownloadMenu downloads={videoDownloads(video, file)} />
              <FavoriteButton type="videos" id={video.id} data={video} />
            </>
          }
        />
      }
      media={
        <div
          id="detail-media"
          className="[container-type:size] mb-2 grid h-full w-full place-items-center xl:max-h-190"
        >
          <div
            className="overflow-hidden rounded-2xl bg-scrim"
            style={fitAspect(video.width, video.height)}
          >
            <VideoPlayer src={file.link} poster={video.image} />
          </div>
        </div>
      }
      credit={
        <>
          Video by{" "}
          <CreditLink href={video.user.url}>{video.user.name}</CreditLink> -{" "}
          {duration}
        </>
      }
    >
      <DetailTitle>
        {titleFromVideoUrl(video.url) || "Video Detail"}
      </DetailTitle>

      <div className="space-y-2 text-body-medium text-on-surface-variant">
        <p>
          Resolution: {video.width}x{video.height}
        </p>
        <p>Duration: {duration}</p>
      </div>

      <SimilarSection className="mt-8" count={similar.length}>
        <MasonryGrid>
          {similar.map((v) => (
            <VideoCard key={v.id} video={v} lightboxItems={similar} />
          ))}
        </MasonryGrid>
      </SimilarSection>
    </DetailLayout>
  );
}
