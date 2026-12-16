import type { GetServerSidePropsContext } from "next";
import type { ArticleApi, ArticlesApiEnvelope } from "@/types/Article";
import type {
  AnnouncementApi,
  AnnouncementsApiEnvelope,
} from "@/types/Announcement";
import { apiGet, isNotFoundError, UUID_RE } from "./apiClient";
import { pageNumber, pageRedirect } from "./portalList";

export type Publication = ArticleApi | AnnouncementApi;

export type PublishedListResult = {
  items: Publication[];
  hasMore: boolean;
  page: number;
  pageSize: number;
  total: number | null;
  outOfRange: boolean;
};

const PUB_PAGE_SIZE = 10;
// shortcut: legacy backend ignores status=PUBLISHED; cap fallback scan at 20 upstream pages until backend filters before pagination.
const MAX_LEGACY_PAGES = 20;

const pubId = (v: Publication) => ("articles_id" in v ? v.articles_id : v.id);
const pubDate = (v: Publication) =>
  "date" in v ? v.date : v.published_date || "";
const comparePubs = (a: Publication, b: Publication) =>
  pubDate(b).localeCompare(pubDate(a)) || pubId(a).localeCompare(pubId(b));

export async function publishedDetail(article: boolean, key: string) {
  const trimmed = key.trim();
  if (!trimmed) return null;
  const isUuid = UUID_RE.test(trimmed);
  if (!article && !isUuid) return null;
  const id = encodeURIComponent(trimmed);
  const path = article ? "/articles" : "/announcement";
  const notFoundMessage = article
    ? "Article not found"
    : "Announcement not found";
  const item = await apiGet<Publication>(
    path + (article && !isUuid ? "?slug=" : "?id=") + id,
  ).catch((error) => {
    if (!isNotFoundError(error, notFoundMessage)) throw error;
    return null;
  });
  return item?.status === "PUBLISHED" ? item : null;
}

type RawPubPage = {
  data: Publication[];
  total: number | null;
  pageSize: number;
  hasMore: boolean;
};

async function fetchRawPubPage(
  article: boolean,
  page: number,
  limit: number,
): Promise<RawPubPage> {
  const path = article ? "/articles" : "/announcement";
  const res = await apiGet<ArticlesApiEnvelope | AnnouncementsApiEnvelope>(
    `${path}?status=PUBLISHED&page=${page}&limit=${limit}`,
  );
  if (!res || !Array.isArray(res.data)) {
    throw new Error("Format daftar publikasi tidak sesuai");
  }
  const pageSize =
    typeof res.pageSize === "number" && res.pageSize > 0 ? res.pageSize : limit;
  const total =
    typeof res.total === "number" && res.total >= 0 ? res.total : null;
  const hasMore =
    typeof res.hasMore === "boolean"
      ? res.hasMore
      : total !== null
        ? (page - 1) * pageSize + res.data.length < total
        : false;
  return { data: res.data, total, pageSize, hasMore };
}

async function verifyPublished(data: Publication[]) {
  let sawUnfiltered = false;
  const checked = await Promise.all(
    data.map(async (item) => {
      if ("articles_id" in item && !item.status) {
        sawUnfiltered = true;
        const detail = await apiGet<ArticleApi>(
          "/articles?id=" + encodeURIComponent(item.articles_id),
        ).catch((error) => {
          if (!isNotFoundError(error, "Article not found")) throw error;
          return null;
        });
        return detail?.status === "PUBLISHED" ? detail : null;
      }
      if (item.status !== "PUBLISHED") {
        sawUnfiltered = true;
        return null;
      }
      return item;
    }),
  );
  return {
    published: checked.filter((v): v is Publication => !!v),
    sawUnfiltered,
  };
}

export async function publishedList(
  article: boolean,
  page: number,
  limit = PUB_PAGE_SIZE,
): Promise<PublishedListResult> {
  const first = await fetchRawPubPage(article, page, limit);

  if (!first.data.length && !first.hasMore) {
    return {
      items: [],
      hasMore: false,
      page,
      pageSize: limit,
      total: first.total ?? (page === 1 ? 0 : null),
      outOfRange: page > 1,
    };
  }

  const firstChecked = await verifyPublished(first.data);
  if (!firstChecked.sawUnfiltered && first.data.length > 0) {
    return {
      items: [...firstChecked.published].sort(comparePubs),
      hasMore: first.hasMore,
      page,
      pageSize: first.pageSize,
      total: first.total,
      outOfRange: false,
    };
  }

  const byId = new Map<string, Publication>();
  const addItems = (items: Publication[]) => {
    for (const item of items) byId.set(pubId(item), item);
  };

  let exhausted = false;
  if (page === 1) {
    addItems(firstChecked.published);
    exhausted = !first.hasMore;
    for (
      let nextPage = 2;
      !exhausted && nextPage <= MAX_LEGACY_PAGES;
      nextPage++
    ) {
      const raw = await fetchRawPubPage(article, nextPage, limit);
      const checked = await verifyPublished(raw.data);
      addItems(checked.published);
      exhausted = !raw.hasMore || raw.data.length === 0;
    }
  } else {
    for (let p = 1; !exhausted && p <= MAX_LEGACY_PAGES; p++) {
      const raw = p === page ? first : await fetchRawPubPage(article, p, limit);
      const checked =
        p === page ? firstChecked : await verifyPublished(raw.data);
      addItems(checked.published);
      exhausted = !raw.hasMore || raw.data.length === 0;
    }
  }

  const all = [...byId.values()].sort(comparePubs);
  const start = (page - 1) * limit;
  const items = all.slice(start, start + limit);
  const hasMore = start + items.length < all.length || !exhausted;
  return {
    items,
    hasMore,
    page,
    pageSize: limit,
    total: exhausted ? all.length : null,
    outOfRange: page > 1 && items.length === 0 && exhausted,
  };
}
export const publicationProps =
  (article: boolean, detail = false) =>
  async (ctx: GetServerSidePropsContext) => {
    if (!detail) {
      const redirect = pageRedirect(ctx);
      if (redirect) return redirect;
    }
    const page = pageNumber(ctx);
    try {
      if (detail) {
        const id = ctx.params?.id;
        const item =
          typeof id === "string" ? await publishedDetail(article, id) : null;
        if (!item) return { notFound: true as const };
        return {
          props: { article, detail, page, items: [item], hasMore: false },
        };
      }
      const { items, hasMore, outOfRange } = await publishedList(article, page);
      if (outOfRange) return { notFound: true as const };
      return {
        props: {
          article,
          detail,
          page,
          items,
          hasMore,
        },
      };
    } catch {
      ctx.res.statusCode = 503;
      return { props: { article, detail, page, items: null, hasMore: false } };
    }
  };
