import React, { FC, useEffect, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/layout/MainLayout";
import SEO from "@/components/SEO";
import PageHeaderBanner from "@/components/portal/PageHeaderBanner";
import KesiswaanSection from "@/components/portal/KesiswaanSection";
import { formatPortalDate } from "@/components/portal/portalData";
import type {
  AnnouncementApi,
  AnnouncementsApiEnvelope,
} from "@/types/Announcement";
import type { ArticleApi } from "@/types/Article";
import { apiGet } from "@/utils/apiClient";

const InformasiPage: FC = () => {
  const [announcements, setAnnouncements] = useState<AnnouncementApi[]>([]);
  const [articles, setArticles] = useState<ArticleApi[]>([]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const [annRes, artRes] = await Promise.allSettled([
        apiGet<AnnouncementsApiEnvelope>("/announcement?page=1&limit=10"),
        fetch("/api/public-articles").then(
          (r) => r.json() as Promise<{ data?: ArticleApi[] }>
        ),
      ]);

      if (!active) return;

      if (
        annRes.status === "fulfilled" &&
        Array.isArray(annRes.value.data)
      ) {
        const published = annRes.value.data
          .filter((item) => item.status === "PUBLISHED")
          .sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
          .slice(0, 3);
        setAnnouncements(published);
      }

      if (artRes.status === "fulfilled" && Array.isArray(artRes.value.data)) {
        setArticles(artRes.value.data.slice(0, 3));
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <MainLayout>
      <SEO
        title="Informasi Sekolah"
        description="Temukan prestasi siswa, pengumuman, dan artikel sekolah SMK Negeri 4 Mataram."
      />

      <PageHeaderBanner
        title="Informasi sekolah"
        subtitle="Temukan prestasi siswa, pengumuman, dan artikel sekolah."
      />

      <KesiswaanSection />

      <section className="w-full bg-[#f8f6ef]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-2 gap-[36px] lg:gap-[74px] items-start px-[22px] py-[42px] lg:px-[96px] lg:py-[68px]">
          <div className="flex flex-col gap-[18px]">
            <div className="h-[2px] w-full bg-[#0a3458]" />
            <Link href="/pengumuman" className="w-fit">
              <h2 className="font-newsreader text-[31px] font-medium leading-[41px] lg:text-[40px] lg:leading-[53px] text-[#092641] hover:text-[#0a3458]">
                Pengumuman
              </h2>
            </Link>
            {announcements.length === 0 ? (
              <p className="font-dm-sans text-[16px] font-normal leading-[21px] text-[#526679]">
                Belum ada pengumuman yang diterbitkan.
              </p>
            ) : (
              <>
                <div className="w-full border-t border-[#d1d9dd]">
                  {announcements.map((item) => (
                    <Link
                      key={item.id}
                      href={`/pengumuman/${item.id}`}
                      className="group flex flex-col gap-[8px] py-[18px] border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.02]"
                    >
                      <p className="font-dm-sans font-bold text-[12px] leading-[17px] tracking-[1px] text-[#526679]">
                        {formatPortalDate(item.date)}
                      </p>
                      <h3 className="font-newsreader font-medium text-[22px] leading-[28px] lg:text-[24px] lg:leading-[31px] text-[#092641] group-hover:text-[#0a3458]">
                        {item.title}
                      </h3>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/pengumuman"
                  className="group inline-flex items-center gap-[12px] text-[#092641] w-fit pt-1"
                >
                  <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
                    Semua pengumuman
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-sans text-[20px] leading-[26px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-col gap-[18px]">
            <div className="h-[2px] w-full bg-[#0a3458]" />
            <Link href="/artikel" className="w-fit">
              <h2 className="font-newsreader text-[31px] font-medium leading-[41px] lg:text-[40px] lg:leading-[53px] text-[#092641] hover:text-[#0a3458]">
                Artikel
              </h2>
            </Link>
            {articles.length === 0 ? (
              <p className="font-dm-sans text-[16px] font-normal leading-[21px] text-[#526679]">
                Belum ada artikel yang diterbitkan.
              </p>
            ) : (
              <>
                <div className="w-full border-t border-[#d1d9dd]">
                  {articles.map((item) => (
                    <Link
                      key={item.articles_id}
                      href={`/artikel/${item.slug || item.articles_id}`}
                      className="group flex flex-col gap-[8px] py-[18px] border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.02]"
                    >
                      {item.published_date && (
                        <p className="font-dm-sans font-bold text-[12px] leading-[17px] tracking-[1px] text-[#526679]">
                          {formatPortalDate(item.published_date)}
                        </p>
                      )}
                      <h3 className="font-newsreader font-medium text-[22px] leading-[28px] lg:text-[24px] lg:leading-[31px] text-[#092641] group-hover:text-[#0a3458]">
                        {item.title}
                      </h3>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/artikel"
                  className="group inline-flex items-center gap-[12px] text-[#092641] w-fit pt-1"
                >
                  <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
                    Semua artikel
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-sans text-[20px] leading-[26px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default InformasiPage;
