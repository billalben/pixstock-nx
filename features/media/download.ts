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
