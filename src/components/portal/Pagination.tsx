import Link from "next/link";
import { useRouter } from "next/router";
import type { Listing } from "@/utils/portalList";

export default function Pagination({
  page,
  total,
  pageSize,
}: Omit<Listing<unknown>, "data">) {
  const { pathname, query } = useRouter();
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1 && page === 1) return null;
  const href = (n: number) => {
    const nextQuery: Record<string, string> = {};
    const nama = typeof query.nama === "string" ? query.nama.trim() : "";
    if (nama) nextQuery.nama = nama;
    if (n > 1) nextQuery.page = String(n);
    return { pathname, query: nextQuery };
  };
  return (
    <nav
      aria-label="Halaman"
      className="flex flex-wrap items-center gap-4 text-sm"
    >
      {page > 1 && (
        <Link
          className="paper p-3 font-bold"
          href={href(Math.min(pages, page - 1))}
        >
          Sebelumnya
        </Link>
      )}
      {page <= pages && (
        <span>
          {page} dari {pages}
        </span>
      )}
      {page < pages && (
        <Link className="paper p-3 font-bold" href={href(page + 1)}>
          Berikutnya ↗
        </Link>
      )}
    </nav>
  );
}
