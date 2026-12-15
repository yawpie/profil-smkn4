import { apiGet } from "@/utils/apiClient";
import type { GetServerSidePropsContext } from "next";

export type Listing<T> = {
  data: T[];
  page: number;
  total: number;
  pageSize: number;
};
export function pageNumber({ query }: GetServerSidePropsContext) {
  const page = Number(query.page);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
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
