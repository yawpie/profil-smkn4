import {
  majorName,
  orderedMajors,
  photoUrl,
  FALLBACK_MAJORS,
  FALLBACK_STATS,
  type PortalMajorItem,
  type PortalStats,
} from "@/components/portal/portalData";
import React from "react";
import Link from "next/link";
import MainLayout from "@/components/layout/MainLayout";
import SEO from "@/components/SEO";
import KesiswaanSection from "@/components/portal/KesiswaanSection";
import InstagramSection from "@/components/portal/InstagramSection";
import type { DashboardTotalsResponse } from "@/types/DashboardTotals";
import type { MajorsApiEnvelope } from "@/types/Major";
import type { SlidesApiEnvelope } from "@/types/Slide";
import { apiGet } from "@/utils/apiClient";

const FALLBACK_BUILDING_IMG = "/images/portal/gedung-sekolah.png";

type HomePageProps = {
  majors?: PortalMajorItem[];
  stats?: PortalStats;
  buildingImg?: string;
};

export async function getServerSideProps() {
  const [slidesRes, majorsRes, statsRes] = await Promise.allSettled([
    apiGet<SlidesApiEnvelope>("/slides"),
    apiGet<MajorsApiEnvelope>("/majors?page=1&limit=20"),
    apiGet<DashboardTotalsResponse>("/stats"),
  ]);

  let buildingImg = FALLBACK_BUILDING_IMG;
  if (
    slidesRes.status === "fulfilled" &&
    Array.isArray(slidesRes.value?.data)
  ) {
    const activeSlide = slidesRes.value.data
      .filter((s) => s.isActive && Boolean(s.image_url))
      .sort((a, b) => a.order - b.order)[0];
    if (activeSlide?.image_url) {
      buildingImg = photoUrl(activeSlide.image_url) || FALLBACK_BUILDING_IMG;
    }
  }

  let majors: PortalMajorItem[] = FALLBACK_MAJORS;
  if (
    majorsRes.status === "fulfilled" &&
    Array.isArray(majorsRes.value?.data) &&
    majorsRes.value.data.length > 0
  ) {
    majors = orderedMajors(majorsRes.value.data)
      .slice(0, 5)
      .map((m, i) => {
        const id = typeof m.id === "string" && m.id.trim() ? m.id.trim() : "";
        return {
          ...(id ? { id } : {}),
          name: majorName(m.name),
          image:
            photoUrl(m.image_url) ||
            FALLBACK_MAJORS[i % FALLBACK_MAJORS.length].image,
        };
      });
  }

  let stats: PortalStats = FALLBACK_STATS;
  if (statsRes.status === "fulfilled" && statsRes.value?.data) {
    const d = statsRes.value.data;
    stats = {
      majors: d.majors ?? FALLBACK_STATS.majors,
      teachers: d.teachers ?? FALLBACK_STATS.teachers,
      extracurriculars: d.extracurriculars ?? FALLBACK_STATS.extracurriculars,
      achievements: d.achievements ?? FALLBACK_STATS.achievements,
    };
  }

  return {
    props: {
      majors,
      stats,
      buildingImg,
    },
  };
}

export default function HomePage({
  majors = FALLBACK_MAJORS,
  stats = FALLBACK_STATS,
  buildingImg = FALLBACK_BUILDING_IMG,
}: HomePageProps) {
  const visibleMajors = majors.slice(0, 5);
  const hasMajorDetails = visibleMajors.some((m) => Boolean(m.id));

  const statItems = [
    { value: stats.majors, label: "Jurusan" },
    { value: stats.teachers, label: "Guru" },
    { value: stats.extracurriculars, label: "Ekstrakurikuler" },
    { value: stats.achievements, label: "Prestasi" },
  ];

  return (
    <MainLayout>
      <SEO
        title="SMKN 4 Mataram"
        description="Dari ruang praktik ke dunia kerja. Portal resmi SMK Negeri 4 Mataram."
      />

      {/* Sorotan / Hero */}
      <section className="relative w-full bg-[#061e35] overflow-hidden">
        <div className="lg:hidden relative min-h-[604px] bg-[#092641] flex flex-col justify-end px-[22px] py-[30px]">
          <div className="absolute inset-x-0 top-0 h-[342px]">
            <img
              src="/images/portal/hero-kuliner.png"
              alt="Praktik kuliner SMK Negeri 4 Mataram"
              className="size-full object-cover object-[88%_center]"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[355px]"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(9, 38, 65, 0) 0%, rgba(9, 38, 65, 0) 50%, rgba(9, 38, 65, 0.85) 85%, rgb(9, 38, 65) 96%, rgb(9, 38, 65) 100%)",
            }}
          />
          <div className="relative z-10 pt-[275px] flex flex-col gap-[19px] max-w-[346px]">
            <div className="flex items-center gap-[12px]">
              <span className="h-[2px] w-[30px] shrink-0 bg-[#ffcf63]" />
              <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#ffcf63]">
                SMK NEGERI 4 MATARAM
              </p>
            </div>
            <h1 className="font-newsreader tracking-[-1.3px]">
              <span className="block font-medium text-[43px] leading-[47px] text-white">
                Dari ruang praktik
              </span>
              <span className="block italic font-normal text-[45px] leading-[49px] tracking-[-1.5px] text-[#ffcf63]">
                ke dunia kerja.
              </span>
            </h1>
            <p className="font-dm-sans font-normal text-[16px] leading-[24px] text-white">
              Temukan bidang yang kamu minati dan asah keterampilan bersama guru
              SMKN 4 Mataram.
            </p>
            <Link
              href="/jurusan"
              className="bg-[#ffcf63] hover:bg-[#f3c04d] transition-colors text-[#092641] h-[50px] px-[20px] inline-flex items-center gap-[24px] w-fit"
            >
              <span className="font-dm-sans font-bold text-[16px] leading-[21px]">
                Jelajahi jurusan
              </span>
              <span
                aria-hidden="true"
                className="font-sans text-[21px] leading-[28px]"
              >
                ↗
              </span>
            </Link>
          </div>
        </div>

        <div className="hidden lg:block relative h-[614px] w-full">
          <img
            src="/images/portal/hero-kuliner.png"
            alt="Praktik kuliner SMK Negeri 4 Mataram"
            className="absolute inset-0 size-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(6, 30, 53, 0.98) 0%, rgba(6, 30, 53, 0.88) 28%, rgba(6, 30, 53, 0.57) 50%, rgba(6, 30, 53, 0.04) 69%, rgba(6, 30, 53, 0) 100%)",
            }}
          />
          <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-center px-[96px]">
            <div className="flex w-[685px] flex-col items-start gap-[28px]">
              <div className="flex items-center gap-[12px]">
                <span className="h-[2px] w-[30px] shrink-0 bg-[#ffcf63]" />
                <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#ffcf63]">
                  SMK NEGERI 4 MATARAM
                </p>
              </div>
              <h1 className="font-newsreader">
                <span className="block font-medium text-[83px] leading-[85px] tracking-[-2.5px] text-white">
                  Dari ruang praktik
                </span>
                <span className="block italic font-normal text-[85px] leading-[88px] tracking-[-1.5px] text-[#ffcf63]">
                  ke dunia kerja.
                </span>
              </h1>
              <p className="w-[510px] font-dm-sans font-normal text-[20px] leading-[31px] text-white">
                Temukan bidang yang kamu minati dan asah keterampilan bersama
                guru SMKN 4 Mataram.
              </p>
              <Link
                href="/jurusan"
                className="bg-[#ffcf63] hover:bg-[#f3c04d] transition-colors text-[#092641] h-[50px] px-[20px] inline-flex items-center gap-[24px]"
              >
                <span className="font-dm-sans font-bold text-[16px] leading-[21px]">
                  Jelajahi jurusan
                </span>
                <span
                  aria-hidden="true"
                  className="font-sans text-[21px] leading-[28px]"
                >
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pilihan jurusan */}
      <section className="w-full bg-[#f8f6ef]">
        <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row lg:items-center lg:justify-between gap-[28px] lg:gap-[82px] px-[22px] py-[44px] lg:px-[96px] lg:py-[86px]">
          <div className="w-full lg:w-[550px] flex flex-col gap-[16px] lg:gap-[22px]">
            <div className="flex items-center gap-[12px]">
              <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
              <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#0a3458]">
                PENDIDIKAN VOKASI
              </p>
            </div>
            <h2 className="font-newsreader font-medium text-[39px] leading-[44px] lg:text-[57px] lg:leading-[64px] tracking-[-1.6px] text-[#092641]">
              Program keahlian
            </h2>
            <div className="border-t border-[#d1d9dd]">
              {visibleMajors.map((major, index) => {
                const number = String(index + 1).padStart(2, "0");
                return major.id ? (
                  <Link
                    key={major.id}
                    href={`/jurusan/${encodeURIComponent(major.id)}`}
                    className="group flex h-[58px] lg:h-[67px] items-center justify-between border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.03]"
                  >
                    <div className="flex items-center gap-[15px] lg:gap-[24px]">
                      <span className="font-dm-sans font-medium text-[13px] leading-[17px] text-[#526679]">
                        {number}
                      </span>
                      <span className="font-newsreader font-medium text-[23px] leading-[29px] lg:text-[30px] lg:leading-[36px] tracking-[-0.4px] text-[#092641] group-hover:text-[#0a3458]">
                        {major.name}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-sans text-[19px] leading-[25px] lg:text-[23px] lg:leading-[30px] text-[#0a3458] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </Link>
                ) : (
                  <div
                    key={major.name}
                    className="flex h-[58px] lg:h-[67px] items-center justify-between border-b border-[#d1d9dd]"
                  >
                    <div className="flex items-center gap-[15px] lg:gap-[24px]">
                      <span className="font-dm-sans font-medium text-[13px] leading-[17px] text-[#526679]">
                        {number}
                      </span>
                      <span className="font-newsreader font-medium text-[23px] leading-[29px] lg:text-[30px] lg:leading-[36px] tracking-[-0.4px] text-[#092641]">
                        {major.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            {!hasMajorDetails && (
              <Link
                href="/jurusan"
                className="group inline-flex items-center gap-[12px] text-[#092641] w-fit pt-1"
              >
                <span className="font-dm-sans font-bold text-[15px] leading-[20px] lg:text-[17px] lg:leading-[22px]">
                  Lihat semua jurusan
                </span>
                <span
                  aria-hidden="true"
                  className="font-sans text-[20px] leading-[26px] lg:text-[22px] lg:leading-[29px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </Link>
            )}
          </div>

          <div className="w-full lg:w-[616px] flex flex-col gap-[14px]">
            <div className="h-[205px] sm:h-[320px] lg:h-[398px] w-full overflow-hidden bg-[#d1d9dd]/40">
              <img
                src={buildingImg}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_BUILDING_IMG;
                }}
                alt="Dokumentasi SMK Negeri 4 Mataram"
                className="size-full object-cover"
              />
            </div>
            <Link
              href="/visi-misi"
              className="group inline-flex items-center gap-[12px] text-[#092641] w-fit"
            >
              <span className="font-dm-sans font-bold text-[15px] leading-[20px] lg:text-[17px] lg:leading-[22px]">
                Kenali SMKN 4 Mataram
              </span>
              <span
                aria-hidden="true"
                className="font-sans text-[20px] leading-[26px] lg:text-[22px] lg:leading-[29px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Sekolah dalam angka */}
      <section className="w-full bg-[#092641]">
        <div className="mx-auto max-w-[1440px] px-[22px] py-[34px] lg:px-[96px] lg:py-[52px]">
          <div className="grid grid-cols-2 gap-y-[30px] lg:flex lg:items-center lg:gap-0">
            {statItems.map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && (
                  <div className="hidden lg:block bg-[#3e576d] h-[70px] w-px shrink-0" />
                )}
                <div className="flex flex-col items-center gap-[6px] lg:flex-1">
                  <p className="font-newsreader font-medium text-[44px] leading-[46px] lg:text-[60px] lg:leading-[62px] text-[#ffcf63]">
                    {item.value}
                  </p>
                  <p className="font-dm-sans font-medium text-[15px] leading-[20px] lg:text-[17px] lg:leading-[22px] text-white">
                    {item.label}
                  </p>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Kesiswaan */}
      <KesiswaanSection />

      {/* Instagram */}
      <InstagramSection />
    </MainLayout>
  );
}
