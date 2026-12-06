import { toDownloadUrl } from "@/features/media/download";
import type { DownloadOption } from "@/features/media/components/DownloadMenu";
import type { PexelsPhoto } from "@/types/pexels";

const SIZES = [
  { label: "Original", key: "original", name: "original" },
  { label: "Large", key: "large2x", name: "large" },
  { label: "Medium", key: "large", name: "medium" },
  { label: "Small", key: "medium", name: "small" },
] as const;

/** Download links for each photo size, largest first. */
export function photoDownloads(photo: PexelsPhoto): DownloadOption[] {
  return SIZES.map(({ label, key, name }) => ({
    label,
    url: toDownloadUrl(photo.src[key], `pixstock-${photo.id}-${name}.jpeg`),
  }));
}
