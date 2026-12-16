export const SITE_ORIGIN = "https://smkn4mtr.sch.id";
// Set at build time (Dockerfile ARG / deploy-preview.yml). Anything but "preview" is production.
export const IS_PREVIEW = process.env.NEXT_PUBLIC_SITE_ENV === "preview";

/**
 * Absolute production canonical URL for a request path or URL.
 * Drops hash, tracking params and `page<=1`; keeps a valid `page>=2`.
 */
export function canonicalUrl(asPath: string): string {
  const url = new URL(asPath || "/", SITE_ORIGIN);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const page = url.searchParams.get("page") ?? "";
  const n = /^\d+$/.test(page) ? Number(page) : 0;
  return SITE_ORIGIN + path + (n >= 2 ? "?page=" + n : "");
}

/** True when the request carries an active internal name search (`?nama=...`). */
export function hasActiveSearch(asPath: string): boolean {
  return !!new URL(asPath || "/", SITE_ORIGIN).searchParams.get("nama")?.trim();
}

/** Preferred detail path: published article slug when present, otherwise the UUID. */
export function publicationPath(
  article: boolean,
  item: { id: string; slug?: string | null },
): string {
  return (
    (article ? "/artikel/" : "/pengumuman/") +
    encodeURIComponent((article && item.slug) || item.id)
  );
}
