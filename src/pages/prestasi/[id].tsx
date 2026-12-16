import type { GetStaticPropsContext } from "next";
import type { AchievementApi } from "@/types/Achievement";
import { apiGet, isNotFoundError, UUID_RE } from "@/utils/apiClient";
import PortalPage, { Action } from "@/components/portal/PortalPage";
import Photo from "@/components/portal/Photo";
import {
  stripHtml,
  photoUrl,
  formatPortalDate,
} from "@/components/portal/portalData";
import RichTextRenderer from "@/components/RichTextRenderer";

export function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}
export async function getStaticProps({ params }: GetStaticPropsContext) {
  if (typeof params?.id !== "string" || !UUID_RE.test(params.id)) {
    return { notFound: true };
  }
  const item = await apiGet<AchievementApi>(
    "/achievements?id=" + encodeURIComponent(params.id),
  ).catch((error) => {
    if (!isNotFoundError(error, "Achievement not found")) throw error;
    return null;
  });
  if (!item?.id) return { notFound: true, revalidate: 60 };
  return { props: { item }, revalidate: 60 };
}
export default function Detail({ item }: { item: AchievementApi }) {
  const title = stripHtml(item.description) || item.title;
  return (
    <PortalPage
      title={title}
      category="Kesiswaan"
      parent={{ name: "Prestasi siswa", path: "/prestasi" }}
      description={stripHtml(item.content).slice(0, 160) || title}
      image={photoUrl(item.image_url) || undefined}
    >
      <div className="paper">
        <article className="column">
          <p className="label">{item.title}</p>
          <time className="meta" dateTime={item.publishDate}>
            {formatPortalDate(item.publishDate)}
          </time>
          <Photo
            src={item.image_url}
            alt={title}
            ratio="max-h-[520px] object-contain"
          />
          <RichTextRenderer
            className="copy border-t border-[#d1d9dd] pt-6"
            content={item.content || ""}
          />
          <Action href="/prestasi" tone="gold">
            Semua prestasi
          </Action>
        </article>
      </div>
    </PortalPage>
  );
}
