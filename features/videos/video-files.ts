import type { DownloadOption } from "@/features/media/components/DownloadMenu";
import type { PexelsVideo, PexelsVideoFile } from "@/types/pexels";

const MAX_DEFAULT_SHORT_SIDE = 1080;
const MIN_PREVIEW_SHORT_SIDE = 360;

const shortSide = (f: PexelsVideoFile) => Math.min(f.width, f.height);

/** Progressive (non-HLS) files, largest first. `quality` can be null, so we sort by size. */
export function videoFilesBySize(video: PexelsVideo): PexelsVideoFile[] {
  return video.video_files
    .filter((f) => f.quality !== "hls" && f.width && f.height)
    .sort((a, b) => b.width * b.height - a.width * a.height);
}

/**
 * The file we play and download by default: the largest file up to 1080p
 * (4K is too heavy as a default), else the smallest one available.
 */
export function pickVideoFile(video: PexelsVideo): PexelsVideoFile | undefined {
  const files = videoFilesBySize(video);
  return (
    files.find((f) => shortSide(f) <= MAX_DEFAULT_SHORT_SIDE) ??
    files.at(-1) ??
    video.video_files[0]
  );
}

/** A light file for hover previews: the smallest one that is at least 360p. */
export function pickPreviewFile(
  video: PexelsVideo,
): PexelsVideoFile | undefined {
  const files = videoFilesBySize(video).reverse();
  return (
    files.find((f) => shortSide(f) >= MIN_PREVIEW_SHORT_SIDE) ??
    files.at(-1) ??
    video.video_files[0]
  );
}

/** "1080p (1080x1920)", "4K (2160x3840)" */
export function videoFileLabel(f: PexelsVideoFile): string {
  const side = shortSide(f);
  const name = side >= 2160 ? "4K" : side >= 1440 ? "2K" : `${side}p`;
  return `${name} (${f.width}x${f.height})`;
}

/** Download links with the default file (see `pickVideoFile`) first. */
export function videoDownloads(
  video: PexelsVideo,
  defaultFile: PexelsVideoFile,
): DownloadOption[] {
  return [
    defaultFile,
    ...videoFilesBySize(video).filter((f) => f !== defaultFile),
  ].map((f) => ({ label: videoFileLabel(f), url: f.link }));
}
