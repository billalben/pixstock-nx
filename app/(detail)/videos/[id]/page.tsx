import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VideoDetail from "@/features/videos/components/VideoDetail";
import { getSimilarVideos } from "@/features/videos/server";
import { pickVideoFile } from "@/features/videos/video-files";
import { titleFromVideoUrl } from "@/features/videos/video-title";
import { DetailError } from "@/features/media/components/DetailLayout";
import { attempt, loadOrNotFound, parseMediaId } from "@/lib/load";
import { getPopularVideos, getVideoDetail } from "@/lib/pexels";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const result = await attempt(() => getPopularVideos({ perPage: 16 }));
  return result.ok
    ? result.data.videos.map((video) => ({ id: String(video.id) }))
    : [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await attempt(async () =>
    getVideoDetail(Number((await params).id)),
  );
  if (!result.ok) return { title: "Video" };

  const video = result.data;
  const title = titleFromVideoUrl(video.url) || "Video";
  return {
    title: `${title} by ${video.user.name}`,
    description: `${title}. Stock video by ${video.user.name}`,
  };
}

export default async function VideoDetailPage({ params }: Props) {
  const id = parseMediaId((await params).id);

  const result = await loadOrNotFound(() => getVideoDetail(id));
  if (!result.ok) return <DetailError error={result.error} />;

  const video = result.data;
  const file = pickVideoFile(video);
  if (!file) notFound();

  return (
    <VideoDetail
      video={video}
      file={file}
      similar={await getSimilarVideos(video)}
    />
  );
}
