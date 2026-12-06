/**
 * Pexels videos have no title field, but their page URL carries a slug:
 * "https://www.pexels.com/video/a-monk-meditating-on-a-tree-5386411/"
 */

/** Slug words without the trailing id: "a monk meditating on a tree" (or ""). */
export function wordsFromVideoUrl(url: string): string {
  const slug = url.split("/").filter(Boolean).pop() ?? "";
  return slug
    .split("-")
    .filter((part) => part && !/^\d+$/.test(part))
    .join(" ")
    .trim();
}

/** Sentence-cased title: "A monk meditating on a tree" (or "" if none). */
export function titleFromVideoUrl(url: string): string {
  const words = wordsFromVideoUrl(url);
  return words ? words[0].toUpperCase() + words.slice(1) : "";
}
