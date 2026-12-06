const FALLBACK_SITE_URL = "https://stockmedia.billalbenz.com";

function normalizeSiteUrl(value: string | undefined): string {
  const raw = value?.trim();
  if (!raw) return FALLBACK_SITE_URL;
  if (/^https?:\/\//i.test(raw)) return raw;

  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(raw);
  return `${isLocal ? "http" : "https"}://${raw}`;
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const SITE_NAME = "Pixstock";
export const SITE_TITLE = `${SITE_NAME} - A large stock library`;
export const SITE_DESCRIPTION =
  "Explore our exceptional collection of high-quality stock photos and videos powered by Pexels.";

/** Items requested per page by the infinite-scroll galleries. */
export const PER_PAGE = 30;

/** Cache lifetimes (seconds) for Pexels responses. */
export const REVALIDATE = {
  search: 60,
  list: 300,
  detail: 86_400,
} as const;
