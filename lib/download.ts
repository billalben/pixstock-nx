import type { PexelsVideo, PexelsVideoFile } from "@/types/pexels";

/**
 * Returns a URL that makes the browser save the file instead of opening it.
 *
 * The `download` attribute is ignored for cross-origin links, so we rely on
 * the server sending `Content-Disposition: attachment`:
 * - images.pexels.com does this when the URL has `?dl=<filename>`
 * - videos.pexels.com already does it for every file
 */
export function toDownloadUrl(url: string, filename: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "images.pexels.com") {
      parsed.searchParams.set("dl", filename);
      return parsed.toString();
    }
  } catch {
    // Not an absolute URL; return as-is.
  }
  return url;
}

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
