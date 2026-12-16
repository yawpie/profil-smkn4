import { useState } from "react";
import type { GetStaticPropsContext } from "next";
import type { MajorApiResponse } from "@/types/Major";
import type { FacilitiesApiEnvelope, FacilityApi } from "@/types/Facility";
import { apiGet, isNotFoundError, UUID_RE } from "@/utils/apiClient";
import PortalPage, { Action } from "@/components/portal/PortalPage";
import Photo from "@/components/portal/Photo";
import {
  majorName,
  facilityName,
  photoUrl,
  stripHtml,
  FALLBACK_MAJORS,
} from "@/components/portal/portalData";
import Lightbox from "@/components/Lightbox";
import RichTextRenderer from "@/components/RichTextRenderer";

export function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}
export async function getStaticProps({ params }: GetStaticPropsContext) {
  if (typeof params?.id !== "string" || !UUID_RE.test(params.id)) {
    return { notFound: true };
  }
  const major = await apiGet<MajorApiResponse>(
    "/majors?id=" + encodeURIComponent(params.id),
  ).catch((error) => {
    if (!isNotFoundError(error, "Major not found")) throw error;
    return null;
  });
  if (!major?.id) return { notFound: true, revalidate: 60 };
  const facilities = await apiGet<FacilitiesApiEnvelope>(
    "/facilities?limit=20",
  ).catch(() => null);
  const room = facilities?.data?.find((v) =>
    facilityName(v.name)
      .toLowerCase()
      .includes(major.name.trim().toLowerCase()),
  );
  return { props: { major, room: room ?? null }, revalidate: 60 };
}
export default function Major({
  major,
  room,
}: {
  major: MajorApiResponse;
  room: FacilityApi | null;
}) {
  const [zoom, setZoom] = useState<string | null>(null);
  const name = majorName(major.name),
    text = stripHtml(major.description);
  const gallery = major.major_gallery_images?.filter((v) => v.image_url);
  return (
    <PortalPage
      title={name}
      category="Jurusan"
      parent={{ name: "Jurusan", path: "/jurusan" }}
      description={text || undefined}
      image={photoUrl(major.image_url) || undefined}
    >
      <div className="paper">
        <section className="split">
          <div className="stack">
            <Photo
              src={major.image_url}
              fallback={FALLBACK_MAJORS.find((v) => v.name === name)?.image}
              alt={"Tim pengajar " + name}
            />
            {text && !/^tenaga pengajar [^.!?]{1,45}$/i.test(text) ? (
              <RichTextRenderer content={major.description} className="copy" />
            ) : (
              <p className="meta">Tim pengajar jurusan {name}</p>
            )}
          </div>
          <div className="stack">
            <p className="label">Jurusan</p>
            <h2>Guru pengajar</h2>
            {major.guru?.length ? (
              major.guru.map((v, i) => (
                <p className="entry" key={v.guru_id}>
                  <span className="number">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="row-title">{v.name}</span>
                </p>
              ))
            ) : (
              <p>Data guru belum tersedia.</p>
            )}
            <Action href="/jurusan">Semua jurusan</Action>
          </div>
        </section>
      </div>
      {room && (
        <section className="split">
          <div className="stack">
            <p className="label">Fasilitas</p>
            <h2>{facilityName(room.name)}</h2>
            <Action tone="gold" href="/fasilitas">
              Lihat fasilitas
            </Action>
          </div>
          <Photo src={room.image_url} alt={room.name} ratio="aspect-[2/1]" />
        </section>
      )}
      {!!gallery?.length && (
        <section className="wide">
          <h2>Galeri {name}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((v) => (
              <button key={v.id} onClick={() => setZoom(photoUrl(v.image_url))}>
                <Photo src={v.image_url} alt={v.title || name} />
              </button>
            ))}
          </div>
          <Lightbox imageUrl={zoom} onClose={() => setZoom(null)} />
        </section>
      )}
    </PortalPage>
  );
}
