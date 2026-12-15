import React, { FC, useEffect, useState } from "react";
import Link from "next/link";
import type { AchievementsApiEnvelope } from "@/types/Achievement";
import type { ExtracurricularsApiEnvelope } from "@/types/Extracurricular";
import { apiGet } from "@/utils/apiClient";
import {
  FALLBACK_ACHIEVEMENTS,
  FALLBACK_EXTRACURRICULAR,
  photoUrl,
  formatAchievementMeta,
  stripHtml,
  type PortalAchievementItem,
} from "./portalData";

const KesiswaanSection: FC = () => {
  const [achievements, setAchievements] = useState<PortalAchievementItem[]>(
    FALLBACK_ACHIEVEMENTS,
  );
  const [hasLoadedEmpty, setHasLoadedEmpty] = useState(false);
  const [eskul, setEskul] = useState(FALLBACK_EXTRACURRICULAR);
  const [eskulImg, setEskulImg] = useState(FALLBACK_EXTRACURRICULAR.image);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const [achRes, eskulRes] = await Promise.allSettled([
        apiGet<AchievementsApiEnvelope>("/achievements?page=1&limit=10"),
        apiGet<ExtracurricularsApiEnvelope>(
          "/extracurriculars?page=1&limit=20",
        ),
      ]);

      if (!active) return;

      if (achRes.status === "fulfilled" && Array.isArray(achRes.value.data)) {
        const items = achRes.value.data
          .slice()
          .sort(
            (a, b) =>
              new Date(b.publishDate).getTime() -
              new Date(a.publishDate).getTime(),
          )
          .slice(0, 3)
          .map((item) => ({
            id: item.id,
            title: item.title,
            description: stripHtml(item.description) || item.title,
            publishDate: item.publishDate,
          }));
        if (items.length === 0) {
          setAchievements([]);
          setHasLoadedEmpty(true);
        } else {
          setAchievements(items);
          setHasLoadedEmpty(false);
        }
      }

      if (
        eskulRes.status === "fulfilled" &&
        Array.isArray(eskulRes.value.data) &&
        eskulRes.value.data.length > 0
      ) {
        const list = eskulRes.value.data;
        const picked =
          list.find((x) => {
            const lower = x.name.toLowerCase();
            return lower.includes("smeka choir") || lower.includes("choir");
          }) ??
          list.find((x) => Boolean(x.image_url)) ??
          list[0];
        const nextImg =
          photoUrl(picked.image_url) || FALLBACK_EXTRACURRICULAR.image;
        setEskul({
          id: picked.id,
          name: picked.name,
          description:
            stripHtml(picked.description) ||
            FALLBACK_EXTRACURRICULAR.description,
          image: nextImg,
        });
        setEskulImg(nextImg);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row lg:items-center lg:justify-between gap-[40px] lg:gap-[74px] px-[22px] py-[46px] lg:px-[96px] lg:py-[82px]">
        <div className="w-full lg:w-[608px] flex flex-col gap-[20px] lg:gap-[26px]">
          <div className="flex items-center gap-[12px]">
            <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
            <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#0a3458]">
              KABAR SEKOLAH
            </p>
          </div>
          <h2 className="font-newsreader font-medium text-[38px] leading-[43px] lg:text-[55px] lg:leading-[60px] tracking-[-1.3px] text-[#092641]">
            Prestasi siswa
          </h2>

          {hasLoadedEmpty ? (
            <p className="border-y border-[#d1d9dd] py-[20px] font-dm-sans text-[16px] text-[#526679]">
              Belum ada prestasi yang diterbitkan.
            </p>
          ) : (
            <div className="w-full border-t border-[#d1d9dd]">
              {achievements.map((item, idx) => (
                <Link
                  key={item.id || `${item.publishDate}-${idx}`}
                  href={item.id ? `/prestasi/${item.id}` : "/prestasi"}
                  className="group flex flex-col gap-[9px] py-[20px] border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.02]"
                >
                  <p className="font-dm-sans font-bold text-[12px] leading-[17px] tracking-[1px] text-[#526679] whitespace-pre-wrap uppercase">
                    {formatAchievementMeta(item.publishDate, item.title)}
                  </p>
                  <h3 className="font-newsreader font-medium text-[24px] leading-[29px] lg:text-[29px] lg:leading-[35px] tracking-[-0.3px] text-[#092641] group-hover:text-[#0a3458] lg:max-w-[600px]">
                    {item.description}
                  </h3>
                </Link>
              ))}
            </div>
          )}

          <Link
            href="/prestasi"
            className="group inline-flex items-center gap-[12px] text-[#092641] w-fit"
          >
            <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
              Semua prestasi
            </span>
            <span
              aria-hidden="true"
              className="font-sans text-[20px] leading-[26px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>
        </div>

        <div className="w-full lg:w-[566px] flex flex-col gap-[20px]">
          <div className="relative h-[201px] sm:h-[280px] lg:h-[324px] w-full overflow-hidden bg-[#f8f6ef]">
            <img
              src={eskulImg}
              onError={() => setEskulImg(FALLBACK_EXTRACURRICULAR.image)}
              alt={eskul.name}
              className="size-full object-cover"
            />
          </div>
          <div className="flex items-center gap-[12px]">
            <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
            <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#0a3458]">
              EKSTRAKURIKULER
            </p>
          </div>
          <h3 className="font-newsreader font-medium text-[33px] leading-[37px] lg:text-[44px] lg:leading-[46px] tracking-[-0.8px] text-[#092641]">
            {eskul.name}
          </h3>
          <p className="font-dm-sans font-normal text-[16px] leading-[24px] lg:text-[18px] lg:leading-[28px] text-[#526679] lg:max-w-[530px] line-clamp-3">
            {eskul.description}
          </p>
          <Link
            href="/ekstrakurikuler"
            className="group inline-flex items-center gap-[12px] text-[#092641] w-fit"
          >
            <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
              Lihat ekstrakurikuler
            </span>
            <span
              aria-hidden="true"
              className="font-sans text-[20px] leading-[26px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default KesiswaanSection;
