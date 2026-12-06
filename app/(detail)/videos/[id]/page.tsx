import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPopularVideos,
  getVideoDetail,
  searchVideos,
  PexelsError,
} from "@/lib/pexels";
import DetailHeader from "@/components/DetailHeader";
import VideoPlayer from "@/components/VideoPlayer";
import VideoCard from "@/components/VideoCard";
import MasonryGrid from "@/components/MasonryGrid";
import ErrorState from "@/components/ErrorState";
import { getFriendlyError } from "@/lib/error-messages";
import {
  pickVideoFile,
  videoFileLabel,
  videoFilesBySize,
} from "@/lib/download";
import type { PexelsVideo } from "@/types/pexels";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const { videos } = await getPopularVideos(1, 16);
    return videos.map((video) => ({ id: String(video.id) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const video = await getVideoDetail(Number(id));
    return {
      title: `Video by ${video.user.name} - Pixstock`,
      description: `Stock video by ${video.user.name}`,
    };
  } catch {
    return { title: "Video - Pixstock" };
  }
}

/** "https://www.pexels.com/video/woman-walking-on-beach-857195/" -> "woman walking on beach" */
function queryFromVideoUrl(url: string): string {
  const slug = url.split("/").filter(Boolean).pop() ?? "";
  return slug
    .split("-")
    .filter((part) => part && !/^\d+$/.test(part))
    .join(" ")
    .trim();
}

async function getSimilarVideos(video: PexelsVideo): Promise<PexelsVideo[]> {
  const exclude = (list: PexelsVideo[]) =>
    list.filter((v) => v.id !== video.id).slice(0, 9);

  const query = queryFromVideoUrl(video.url);
  if (query) {
    try {
      const { videos } = await searchVideos(query, 1, 12);
      const similar = exclude(videos);
      if (similar.length > 0) return similar;
    } catch {
      // fall through to popular videos
    }
  }

  try {
    const { videos } = await getPopularVideos(1, 12);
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
      <DetailHeader
        downloads={downloads}
        favoriteType="videos"
        favoriteId={video.id}
        favoriteData={video}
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
              Video Detail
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
