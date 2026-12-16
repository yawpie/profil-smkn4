import type { GetServerSidePropsContext } from "next";
import type { FacilityApi } from "@/types/Facility";
import type { MajorsApiEnvelope } from "@/types/Major";
import { apiGet } from "@/utils/apiClient";
import {
  isOutOfRangePage,
  list,
  pageNumber,
  pageRedirect,
  type Listing,
} from "@/utils/portalList";
import PortalPage, { Action } from "@/components/portal/PortalPage";
import Photo from "@/components/portal/Photo";
import Pagination from "@/components/portal/Pagination";
import {
  facilityName,
  FALLBACK_FACILITY,
} from "@/components/portal/portalData";
import RichTextRenderer from "@/components/RichTextRenderer";

const labels = {
  TERSEDIA: "Tersedia",
  PERBAIKAN: "Dalam perbaikan",
  DIGUNAKAN: "Sedang digunakan",
  TIDAK_TERSEDIA: "Tidak tersedia",
};
type Props = { items: Listing<FacilityApi> | null; busana: string | null };
export async function getServerSideProps(ctx: GetServerSidePropsContext) {
  const redirect = pageRedirect(ctx);
  if (redirect) return redirect;
  const page = pageNumber(ctx);
  const [items, majors] = await Promise.all([
    list<FacilityApi>("/facilities", page).catch(() => null),
    apiGet<MajorsApiEnvelope>("/majors?limit=20").catch(() => null),
  ]);
  if (!items) {
    ctx.res.statusCode = 503;
  } else if (isOutOfRangePage(page, items)) {
    return { notFound: true as const };
  }
  return {
    props: {
      items,
      busana: majors?.data?.find((m) => /busana/i.test(m.name))?.id ?? null,
    },
  };
}
export default function Facilities({ items, busana }: Props) {
  return (
    <PortalPage
      title="Fasilitas"
      category="SMK Negeri 4 Mataram"
      description="Fasilitas belajar dan praktik SMK Negeri 4 Mataram: ruang kelas, laboratorium, bengkel, dan sarana pendukung."
    >
      {!items?.data.length && (
        <p className="column">
          {items
            ? "Belum ada fasilitas di halaman ini."
            : "Fasilitas gagal dimuat. Silakan muat ulang halaman."}
        </p>
      )}
      {items?.data.map((v, i) => {
        const title = facilityName(v.name),
          sewing = /busana/i.test(title);
        return (
          <div key={v.id} className={i % 2 ? "" : "paper"}>
            <section className="split">
              <Photo
                src={v.image_url}
                fallback={sewing ? FALLBACK_FACILITY.image : undefined}
                alt={title}
                ratio="aspect-[4/3]"
              />
              <div className="stack">
                <p className="label">{labels[v.status]}</p>
                <h2>{title}</h2>
                {v.description && (
                  <RichTextRenderer className="copy" content={v.description} />
                )}
                {v.location && (
                  <div className="entry flex-col">
                    <span className="meta">Lokasi</span>
                    <p className="row-title">{v.location}</p>
                  </div>
                )}
                {sewing && busana && (
                  <Action tone="gold" href={"/jurusan/" + busana}>
                    Lihat jurusan Busana
                  </Action>
                )}
              </div>
            </section>
          </div>
        );
      })}
      {items && (items.total > items.pageSize || items.page > 1) && (
        <div className="wide">
          <Pagination {...items} />
        </div>
      )}
    </PortalPage>
  );
}
