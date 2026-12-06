import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPopularVideos,
  getVideoDetail,
  searchVideos,
  PexelsError,
} from "@/lib/pexels";
import AppBar from "@/components/layout/AppBar";
import DownloadMenu from "@/features/media/components/DownloadMenu";
import FavoriteButton from "@/features/favorites/components/FavoriteButton";
import VideoPlayer from "@/features/videos/components/VideoPlayer";
import VideoCard from "@/features/videos/components/VideoCard";
import MasonryGrid from "@/components/ui/MasonryGrid";
import ErrorState from "@/components/ui/ErrorState";
import { getFriendlyError } from "@/lib/errors";
import {
  titleFromVideoUrl,
  wordsFromVideoUrl,
} from "@/features/videos/video-title";
import {
  pickVideoFile,
  videoFileLabel,
  videoFilesBySize,
} from "@/features/videos/video-files";
import type { PexelsVideo } from "@/types/pexels";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const { videos } = await getPopularVideos({ page: 1, perPage: 16 });
    return videos.map((video) => ({ id: String(video.id) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const video = await getVideoDetail(Number(id));
    const title = titleFromVideoUrl(video.url) || "Video";
    return {
      title: `${title} by ${video.user.name}`,
      description: `${title}. Stock video by ${video.user.name}`,
    };
  } catch {
    return { title: "Video" };
  }
}

async function getSimilarVideos(video: PexelsVideo): Promise<PexelsVideo[]> {
  const exclude = (list: PexelsVideo[]) =>
    list.filter((v) => v.id !== video.id).slice(0, 9);

  const query = wordsFromVideoUrl(video.url);
  if (query) {
    try {
      const { videos } = await searchVideos({ query: query, perPage: 12 });
      const similar = exclude(videos);
      if (similar.length > 0) return similar;
    } catch {
      // fall through to popular videos
    }
  }

  try {
    const { videos } = await getPopularVideos({ page: 1, perPage: 12 });
    return exclude(videos);
  } catch {
    return [];
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default async function VideoDetailPage({ params }: Props) {
  const { id } = await params;
  const videoId = Number(id);

  if (!videoId) notFound();

  let video: PexelsVideo | null = null;
  let loadError: unknown = null;

  try {
    video = await getVideoDetail(videoId);
  } catch (error) {
    loadError = error;
  }

  if (!video) {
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

  const similarVideos = await getSimilarVideos(video);

  const bestVideo = pickVideoFile(video);
  if (!bestVideo) notFound();

  // Default (best ≤1080p) file first so the main Download button uses it.
  const downloads = [
    bestVideo,
    ...videoFilesBySize(video).filter((f) => f !== bestVideo),
  ].map((f) => ({ label: videoFileLabel(f), url: f.link }));

  return (
    <>
      <AppBar
        actions={
          <>
            <DownloadMenu downloads={downloads} />
            <FavoriteButton type="videos" id={video.id} data={video} />
          </>
        }
      />

      <main className="flex-1 pt-16">
        <div className="container xl:grid xl:max-w-360 xl:grid-cols-[1fr_minmax(0,1fr)] xl:items-start xl:gap-6">
          {/* Video Player */}
          <div className="detail-wrapper grid h-147 grid-rows-[1fr_max-content] place-items-center pt-4 md:pt-6 xl:sticky xl:top-19 xl:h-197">
            <div
              id="detail-media"
              className="[container-type:size] mb-2 grid h-full w-full place-items-center xl:max-h-190"
            >
              <div
                className="overflow-hidden rounded-2xl bg-scrim"
                style={{
                  aspectRatio: `${video.width} / ${video.height}`,
                  width: `min(100cqw, calc(100cqh * ${video.width / video.height}))`,
                }}
              >
                <VideoPlayer src={bestVideo.link} poster={video.image} />
              </div>
            </div>
            <p className="text-center text-title-small">
              Video by{" "}
              <a
                href={video.user.url}
                target="_blank"
                rel="noopener"
                className="inline text-primary hover:underline"
              >
                {video.user.name}
              </a>{" "}
              - {formatDuration(video.duration)}
            </p>
          </div>

          {/* Detail Info */}
          <div>
            <h1 className="mt-8 mb-4 text-title-large md:text-headline-medium xl:mt-10">
              {titleFromVideoUrl(video.url) || "Video Detail"}
            </h1>

            <div className="space-y-2">
              <p className="text-body-medium text-on-surface-variant">
                Resolution: {video.width}x{video.height}
              </p>
              <p className="text-body-medium text-on-surface-variant">
                Duration: {formatDuration(video.duration)}
              </p>
            </div>

            {similarVideos.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-3 text-title-large md:mb-5">
                  More like this
                </h2>
                <MasonryGrid>
                  {similarVideos.map((v) => (
                    <VideoCard
                      key={v.id}
                      video={v}
                      lightboxItems={similarVideos}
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
