import type { GetServerSidePropsContext } from "next";
import type { MajorsApiEnvelope } from "@/types/Major";
import { apiGet } from "@/utils/apiClient";
import { list } from "@/utils/portalList";
import { publishedList, type Publication } from "@/utils/publications";
import { IS_PREVIEW, canonicalUrl, publicationPath } from "@/utils/site";

const STATIC = [
  "/", "/informasi", "/visi-misi", "/fasilitas", "/kontak", "/daftar-guru", "/daftar-staff",
  "/artikel", "/pengumuman", "/prestasi", "/jurusan", "/ekstrakurikuler",
];
const MAX_PAGES = 50;

type Entry = { path: string; lastmod?: string | null };

// Collect every page of a paginated list; stops on a short/empty page or the cap.
async function all<T>(fetchPage: (page: number) => Promise<{ items: T[]; more: boolean }>) {
  const out: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { items, more } = await fetchPage(page);
    out.push(...items);
    if (!more || !items.length) break;
  }
  return out;
}

const pubEntries = async (article: boolean): Promise<Entry[]> =>
  (
    await all<Publication>(async (page) => {
      const r = await publishedList(article, page);
      return { items: r.items, more: r.hasMore };
    })
  ).map((v) => ({
    path: publicationPath(article, {
      id: "articles_id" in v ? v.articles_id : v.id,
      slug: "articles_id" in v ? v.slug : null,
    }),
    lastmod: "date" in v ? v.date : v.published_date,
  }));

const simpleEntries = async (
  path: string,
  base: string,
  date?: (v: { publishDate?: string }) => string | undefined,
): Promise<Entry[]> =>
  (
    await all(async (page) => {
      const r = await list<{ id: string; publishDate?: string }>(path, page);
      return { items: r.data, more: page * r.pageSize < r.total };
    })
  ).map((v) => ({ path: base + v.id, lastmod: date?.(v) }));

const validDate = (d?: string | null) => {
  const t = d ? new Date(d) : null;
  return t && !isNaN(t.getTime()) ? t.toISOString() : null;
};

async function build() {
  const [articles, announcements, achievements, clubs, majors] = await Promise.all([
    pubEntries(true),
    pubEntries(false),
    simpleEntries("/achievements", "/prestasi/", (v) => v.publishDate),
    simpleEntries("/extracurriculars", "/ekstrakurikuler/"),
    apiGet<MajorsApiEnvelope>("/majors?limit=20"),
  ]);
  const entries: Entry[] = [
    ...STATIC.map((path) => ({ path })),
    ...articles,
    ...announcements,
    ...achievements,
    ...clubs,
    ...majors.data.map((m) => ({ path: "/jurusan/" + m.id })),
  ];
  const seen = new Set<string>();
  const urls = entries.flatMap((e) => {
    const loc = canonicalUrl(e.path);
    if (seen.has(loc)) return [];
    seen.add(loc);
    const mod = validDate(e.lastmod);
    return ["  <url><loc>" + loc + "</loc>" + (mod ? "<lastmod>" + mod + "</lastmod>" : "") + "</url>"];
  });
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.join("\n") +
    "\n</urlset>\n"
  );
}

// Last valid sitemap, served if the API fails so we never publish an empty 200.
let lastGood: string | null = null;

export async function getServerSideProps({ res }: GetServerSidePropsContext) {
  if (IS_PREVIEW) return { notFound: true as const };
  try {
    lastGood = await build();
  } catch {
    if (!lastGood) {
      res.statusCode = 503;
      res.setHeader("Retry-After", "300");
      res.end();
      return { props: {} };
    }
  }
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.end(lastGood);
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
