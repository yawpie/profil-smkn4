import type { GetStaticPropsContext } from "next";
import type { ExtracurricularApi } from "@/types/Extracurricular";
import { apiGet, isNotFoundError, UUID_RE } from "@/utils/apiClient";
import PortalPage, { Action } from "@/components/portal/PortalPage";
import Photo from "@/components/portal/Photo";
import { stripHtml, photoUrl } from "@/components/portal/portalData";
import RichTextRenderer from "@/components/RichTextRenderer";

export function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}
export async function getStaticProps({ params }: GetStaticPropsContext) {
  if (typeof params?.id !== "string" || !UUID_RE.test(params.id)) {
    return { notFound: true };
  }
  const item = await apiGet<ExtracurricularApi>(
    "/extracurriculars?id=" + encodeURIComponent(params.id),
  ).catch((error) => {
    if (!isNotFoundError(error, "Extracurricular not found")) throw error;
    return null;
  });
  if (!item?.id) return { notFound: true, revalidate: 60 };
  return { props: { item }, revalidate: 60 };
}
export default function Detail({ item }: { item: ExtracurricularApi }) {
  return (
    <PortalPage
      title={item.name}
      category="Kesiswaan"
      parent={{ name: "Ekstrakurikuler", path: "/ekstrakurikuler" }}
      description={stripHtml(item.description).slice(0, 160)}
      image={photoUrl(item.image_url) || undefined}
    >
      <div className="paper">
        <article className="split">
          <Photo src={item.image_url} alt={item.name} ratio="aspect-video" />
          <div className="stack">
            <p className="label">Ekstrakurikuler</p>
            <h2>
              {/choir/i.test(item.name)
                ? "Bernyanyi bersama"
                : "Tentang kegiatan"}
            </h2>
            {item.description && (
              <RichTextRenderer className="copy" content={item.description} />
            )}
            {item.guru?.name && <p>Pembina {item.guru.name}</p>}
            <Action href="/ekstrakurikuler" tone="gold">
              Semua ekstrakurikuler
            </Action>
          </div>
        </article>
      </div>
    </PortalPage>
  );
}
