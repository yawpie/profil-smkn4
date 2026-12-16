import Link from "next/link";
import type { GetServerSidePropsContext } from "next";
import type { AchievementApi } from "@/types/Achievement";
import type { ExtracurricularApi } from "@/types/Extracurricular";
import {
  isOutOfRangePage,
  list,
  pageNumber,
  pageRedirect,
  type Listing,
} from "@/utils/portalList";
import PortalPage, { Action } from "./PortalPage";
import Pagination from "./Pagination";
import Photo from "./Photo";
import { stripHtml, formatPortalDate } from "./portalData";

type Item = AchievementApi | ExtracurricularApi;
export const studentProps =
  (clubs: boolean) => async (ctx: GetServerSidePropsContext) => {
    const redirect = pageRedirect(ctx);
    if (redirect) return redirect;
    const page = pageNumber(ctx);
    const items = await list<Item>(
      clubs ? "/extracurriculars" : "/achievements",
      page,
    ).catch(() => null);
    if (!items) {
      ctx.res.statusCode = 503;
    } else if (isOutOfRangePage(page, items)) {
      return { notFound: true as const };
    }
    return { props: { items, clubs } };
  };
export default function StudentList({
  clubs,
  items,
}: {
  clubs: boolean;
  items: Listing<Item> | null;
}) {
  const rows = items?.data || [];
  const feature =
    clubs && items?.page === 1
      ? rows.find((r) => "name" in r && /choir/i.test(r.name)) || rows[0]
      : null;
  return (
    <PortalPage
      title={clubs ? "Ekstrakurikuler" : "Prestasi siswa"}
      category="Kesiswaan"
      description={
        clubs
          ? "Daftar kegiatan ekstrakurikuler SMK Negeri 4 Mataram untuk mengembangkan minat dan bakat siswa."
          : "Prestasi siswa SMK Negeri 4 Mataram di bidang akademik, kompetisi, dan kegiatan sekolah."
      }
    >
      {feature && "name" in feature && (
        <div className="paper">
          <section className="split">
            <Photo
              src={feature.image_url}
              alt={feature.name}
              ratio="aspect-video"
            />
            <div className="stack">
              <p className="label">Ekstrakurikuler</p>
              <h2>{feature.name}</h2>
              <p className="copy line-clamp-4">
                {stripHtml(feature.description)}
              </p>
              <Action tone="gold" href={"/ekstrakurikuler/" + feature.id}>
                Kenali kegiatan
              </Action>
            </div>
          </section>
        </div>
      )}
      <section className="column">
        {!items ? (
          <p role="alert">Data gagal dimuat. Silakan muat ulang halaman.</p>
        ) : (
          <>
            {!rows.length ? (
              <p>Belum ada data di halaman ini.</p>
            ) : (
              <p className="label">
                {clubs
                  ? feature
                    ? "Kegiatan lainnya"
                    : "Kegiatan siswa"
                  : items.total + " prestasi"}
              </p>
            )}
            {rows
              .filter((r) => r !== feature)
              .map((v, i) => (
                <Link
                  key={v.id}
                  className="entry"
                  href={(clubs ? "/ekstrakurikuler/" : "/prestasi/") + v.id}
                >
                  <span className="number">
                    {String((items.page - 1) * items.pageSize + i + 1).padStart(
                      2,
                      "0",
                    )}
                  </span>
                  {"name" in v ? (
                    <span className="row-title">{v.name}</span>
                  ) : (
                    <div>
                      <p className="row-title">
                        {stripHtml(v.description) || v.title}
                      </p>
                      <p className="meta mt-2">
                        {formatPortalDate(v.publishDate)}　/　{v.title}
                      </p>
                    </div>
                  )}
                </Link>
              ))}
            <Pagination {...items} />
          </>
        )}
      </section>
    </PortalPage>
  );
}
