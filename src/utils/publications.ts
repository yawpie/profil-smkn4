import type { GetServerSidePropsContext } from "next";
import type { ArticleApi, ArticlesApiEnvelope } from "@/types/Article";
import type {
  AnnouncementApi,
  AnnouncementsApiEnvelope,
} from "@/types/Announcement";
import { apiGet, isNotFoundError, UUID_RE } from "./apiClient";
import { pageNumber } from "./portalList";

export type Publication = ArticleApi | AnnouncementApi;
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

export async function publishedList(article: boolean, page: number) {
  const path = article ? "/articles" : "/announcement";
  const { data, hasMore } = await apiGet<
    ArticlesApiEnvelope | AnnouncementsApiEnvelope
  >(path + "?page=" + page + "&limit=10");
  // The article list omits status. Verify each missing status server-side.
  const checked = await Promise.all(
    data.map(async (item) => {
      if ("articles_id" in item && !item.status) {
        const detail = await apiGet<ArticleApi>(
          "/articles?id=" + encodeURIComponent(item.articles_id),
        ).catch((error) => {
          if (!isNotFoundError(error, "Article not found")) throw error;
          return null;
        });
        return detail?.status === "PUBLISHED" ? detail : null;
      }
      return item.status === "PUBLISHED" ? item : null;
    }),
  );
  const items = checked.filter((v): v is Publication => !!v);
  const date = (v: Publication) =>
    "date" in v ? v.date : v.published_date || "";
  return {
    items: items.sort((a, b) => date(b).localeCompare(date(a))),
    hasMore: !!hasMore,
  };
}
export const publicationProps =
  (article: boolean, detail = false) =>
  async (ctx: GetServerSidePropsContext) => {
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
      return {
        props: {
          article,
          detail,
          page,
          ...(await publishedList(article, page)),
        },
      };
    } catch {
      ctx.res.statusCode = 503;
      return { props: { article, detail, page, items: null, hasMore: false } };
    }
  };
