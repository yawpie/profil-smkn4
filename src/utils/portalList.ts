import { apiGet } from "./apiClient";
import type { GetServerSidePropsContext } from "next";

export type Listing<T> = {
  data: T[];
  page: number;
  total: number;
  pageSize: number;
};

const VALID_PAGE_RE = /^[1-9]\d*$/;

export function pageNumber({ query }: GetServerSidePropsContext) {
  const raw = query.page;
  if (typeof raw !== "string" || !VALID_PAGE_RE.test(raw)) return 1;
  const page = Number(raw);
  return Number.isSafeInteger(page) ? page : 1;
}

export function pageRedirect(ctx: GetServerSidePropsContext) {
  const raw = ctx.query.page;
  if (raw === undefined) return null;
  if (
    typeof raw === "string" &&
    VALID_PAGE_RE.test(raw) &&
    Number.isSafeInteger(Number(raw)) &&
    Number(raw) >= 2
  ) {
    return null;
  }
  const safePath = "/" + (ctx.resolvedUrl || "/").replace(/^\/+/, "");
  const url = new URL(safePath, "https://smkn4mtr.sch.id");
  url.searchParams.delete("page");
  const search = url.searchParams.toString();
  return {
    redirect: {
      destination: url.pathname + (search ? "?" + search : ""),
      statusCode: 301 as const,
    },
  };
}

export function isOutOfRangePage(
  page: number,
  listing: Pick<Listing<unknown>, "data" | "total" | "pageSize">,
): boolean {
  if (page <= 1 || listing.data.length > 0) return false;
  if (
    typeof listing.total !== "number" ||
    !Number.isFinite(listing.total) ||
    listing.total < 0
  ) {
    return false;
  }
  const pageSize =
    typeof listing.pageSize === "number" && listing.pageSize > 0
      ? listing.pageSize
      : 1;
  return page > Math.max(1, Math.ceil(listing.total / pageSize));
}

export async function list<T>(path: string, page: number, name = "") {
  const search = name ? "&nama=" + encodeURIComponent(name) : "";
  const result = await apiGet<Listing<T> | { data: Listing<T> }>(
    path + "?page=" + page + "&limit=6" + search,
  );
  const items = "total" in result ? result : result.data;
  if (!Array.isArray(items.data)) throw new Error("Format daftar tidak sesuai");
  return items;
}
