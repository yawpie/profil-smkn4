import Link from "next/link";
import type { Publication } from "@/utils/publications";
import { publicationPath } from "@/utils/site";
import PortalPage, { Action } from "./PortalPage";
import Photo from "./Photo";
import RichTextRenderer from "@/components/RichTextRenderer";
import { stripHtml, photoUrl, formatPortalDate } from "./portalData";

type Props = {
  article: boolean;
  detail: boolean;
  items: Publication[] | null;
  page: number;
  hasMore: boolean;
};
export default function PublicationPage({
  article,
  detail,
  items,
  page,
  hasMore,
}: Props) {
  const section = article ? "Artikel" : "Pengumuman",
    noun = section.toLowerCase(),
    path = "/" + noun;
  const first = items?.[0];
  const canonicalPath =
    detail && first
      ? publicationPath(article, {
          id: "articles_id" in first ? first.articles_id : first.id,
          slug: "articles_id" in first ? first.slug : null,
        })
      : undefined;
  return (
    <PortalPage
      category="Informasi"
      title={detail && first ? first.title : section}
      description={
        detail
          ? stripHtml(first?.content).slice(0, 160) || first?.title
          : article
            ? "Artikel dan berita terbaru dari SMK Negeri 4 Mataram: kegiatan sekolah, prestasi, dan informasi pendidikan."
            : "Pengumuman resmi SMK Negeri 4 Mataram untuk siswa, orang tua, dan masyarakat."
      }
      type={detail && article ? "article" : "website"}
      parent={detail ? { name: section, path } : undefined}
      article={
        detail && article && first && "articles_id" in first
          ? { published: first.published_date, author: first.admin?.username }
          : undefined
      }
      image={detail ? photoUrl(first?.image_url) || undefined : undefined}
      canonicalPath={canonicalPath}
    >
      <div className={detail ? "" : "paper"}>
        <section className="column">
          {!items ? (
            <p role="alert">
              {section} gagal dimuat. Silakan muat ulang halaman.
            </p>
          ) : !items.length ? (
            <>
              <p className="label">Informasi sekolah</p>
              <h2>
                Belum ada {noun}
                {page > 1 || hasMore ? " di halaman ini" : ""}
              </h2>
              <p className="copy">
                {article
                  ? "Sambil menunggu artikel terbaru, lihat kegiatan dan prestasi siswa SMKN 4 Mataram."
                  : "Pengumuman resmi sekolah akan tampil di sini. Untuk informasi lebih lanjut, hubungi sekolah."}
              </p>
              {article ? (
                <Action href="/prestasi" tone="navy">
                  Lihat prestasi siswa
                </Action>
              ) : (
                <Action href="/kontak" tone="navy">
                  Hubungi sekolah
                </Action>
              )}
            </>
          ) : (
            items.map((v, i) => {
              const isArticle = "articles_id" in v;
              const key = isArticle ? v.slug || v.articles_id : v.id;
              const date = formatPortalDate(
                isArticle ? v.published_date || "" : v.date,
              );
              const href = path + "/" + encodeURIComponent(key);
              if (detail)
                return (
                  <article key={key} className="stack">
                    <p className="label">{section}</p>
                    <h2>{v.title}</h2>
                    <p className="meta">{date}</p>
                    <Photo
                      src={v.image_url}
                      alt={v.title}
                      ratio="max-h-[580px] object-contain"
                    />
                    <RichTextRenderer
                      content={v.content}
                      className="copy border-y border-[#d1d9dd] py-6 overflow-x-auto"
                    />
                    <Action href={path} tone="gold">
                      Semua {noun}
                    </Action>
                  </article>
                );
              if (article && i === 0)
                return (
                  <article key={key} className="stack">
                    <Photo
                      src={v.image_url}
                      alt={v.title}
                      ratio="aspect-[2/1]"
                    />
                    <p className="meta">{date}</p>
                    <h2>
                      <Link href={href}>{v.title}</Link>
                    </h2>
                    <p className="copy line-clamp-3">{stripHtml(v.content)}</p>
                    <Action tone="gold" href={href}>
                      Baca artikel
                    </Action>
                  </article>
                );
              return (
                <Link key={key} href={href} className="entry items-center">
                  {article ? (
                    <span className="number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  ) : (
                    <span className="shrink-0 bg-[#092641] text-white p-3 text-center font-bold text-xs">
                      <span className="block font-newsreader text-3xl text-[#ffcf63]">
                        {date.slice(0, 2)}
                      </span>
                      {date.slice(3)}
                    </span>
                  )}
                  <div>
                    <p className="row-title">{v.title}</p>
                    {article && <p className="meta">{date}</p>}
                  </div>
                </Link>
              );
            })
          )}
          {!detail && items && (page > 1 || hasMore) && (
            <nav className="flex gap-6" aria-label="Halaman">
              {page > 1 && (
                <Link href={page > 2 ? path + "?page=" + (page - 1) : path}>
                  Sebelumnya
                </Link>
              )}
              {hasMore && (
                <Link href={path + "?page=" + (page + 1)}>Berikutnya</Link>
              )}
            </nav>
          )}
        </section>
      </div>
    </PortalPage>
  );
}
