import {
  majorName,
  orderedMajors,
  facilityName,
  photoUrl,
  FALLBACK_FACILITY,
  FALLBACK_MAJORS,
  resolveMajorFallbackImage,
} from "@/components/portal/portalData";
import React, { FC } from "react";
import Link from "next/link";
import MainLayout from "@/components/layout/MainLayout";
import SEO from "@/components/SEO";
import PageHeaderBanner from "@/components/portal/PageHeaderBanner";
import type { FacilitiesApiEnvelope } from "@/types/Facility";
import type { MajorsApiEnvelope } from "@/types/Major";
import { apiGet } from "@/utils/apiClient";

type MajorCardItem = {
  id?: string;
  name: string;
  image: string;
  fallbackImage: string;
};

type FacilityCardItem = {
  name: string;
  image: string;
};

type JurusanPageProps = {
  majors?: MajorCardItem[];
  facility?: FacilityCardItem;
};

const DEFAULT_MAJOR_CARDS: MajorCardItem[] = FALLBACK_MAJORS.map((m) => ({
  name: m.name,
  image: m.image,
  fallbackImage: m.image,
}));

export async function getServerSideProps() {
  const [majorsRes, facilitiesRes] = await Promise.allSettled([
    apiGet<MajorsApiEnvelope>("/majors?page=1&limit=20"),
    apiGet<FacilitiesApiEnvelope>("/facilities?page=1&limit=20"),
  ]);

  let majors: MajorCardItem[] = DEFAULT_MAJOR_CARDS;
  if (
    majorsRes.status === "fulfilled" &&
    Array.isArray(majorsRes.value?.data) &&
    majorsRes.value.data.length > 0
  ) {
    majors = orderedMajors(majorsRes.value.data).map((m, i) => {
      const fallback = resolveMajorFallbackImage(m.name, i);
      const id = typeof m.id === "string" && m.id.trim() ? m.id.trim() : "";
      return {
        ...(id ? { id } : {}),
        name: majorName(m.name),
        image: photoUrl(m.image_url) || fallback,
        fallbackImage: fallback,
      };
    });
  }

  let facility: FacilityCardItem = FALLBACK_FACILITY;
  if (
    facilitiesRes.status === "fulfilled" &&
    Array.isArray(facilitiesRes.value?.data) &&
    facilitiesRes.value.data.length > 0
  ) {
    const list = facilitiesRes.value.data;
    const picked =
      list.find((f) => {
        const lower = f.name.toLowerCase();
        return lower.includes("busana") || lower.includes("praktik");
      }) ??
      list.find((f) => Boolean(f.image_url)) ??
      list[0];
    facility = {
      name: facilityName(picked.name),
      image: photoUrl(picked.image_url) || FALLBACK_FACILITY.image,
    };
  }

  return {
    props: {
      majors,
      facility,
    },
  };
}

const JurusanPage: FC<JurusanPageProps> = ({
  majors = DEFAULT_MAJOR_CARDS,
  facility = FALLBACK_FACILITY,
}) => {
  const hasMajorDetails = majors.some((m) => Boolean(m.id));

  return (
    <MainLayout>
      <SEO
        title="Pilihan Jurusan"
        description="Kenali lima program keahlian dan tim pengajarnya di SMK Negeri 4 Mataram."
      />

      <PageHeaderBanner
        title="Pilihan jurusan"
        subtitle="Kenali lima program keahlian dan tim pengajarnya."
      />

      <section className="w-full bg-[#f8f6ef]">
        <div className="mx-auto max-w-[1440px] px-[22px] py-[40px] lg:px-[96px] lg:py-[74px]">
          {!hasMajorDetails && (
            <p className="mb-[28px] font-dm-sans text-[15px] leading-[23px] text-[#526679]">
              Detail program keahlian sedang tidak dapat dimuat sementara. Anda
              tetap dapat melihat ringkasan jurusan di bawah atau menelusuri{" "}
              <Link
                href="/fasilitas"
                className="font-bold text-[#092641] underline underline-offset-4"
              >
                fasilitas praktik sekolah
              </Link>
              .
            </p>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-[40px] gap-y-[36px] lg:gap-y-[54px]">
            {majors.map((major, index) => {
              const label = `JURUSAN ${String(index + 1).padStart(2, "0")}`;
              return major.id ? (
                <Link
                  key={major.id}
                  href={`/jurusan/${encodeURIComponent(major.id)}`}
                  className="group flex flex-col gap-[17px]"
                >
                  <div className="relative h-[230px] sm:h-[320px] lg:h-[403px] w-full overflow-hidden bg-[#d1d9dd]/40">
                    <img
                      src={major.image}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = major.fallbackImage;
                      }}
                      alt={`Tim pengajar ${major.name}`}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center gap-[12px]">
                    <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
                    <p className="font-dm-sans text-[12px] font-bold leading-[18px] tracking-[1.6px] text-[#0a3458]">
                      {label}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[#092641]">
                    <h2 className="font-newsreader text-[28px] font-medium leading-[35px] tracking-[-0.6px] lg:text-[38px] lg:leading-[46px] group-hover:text-[#0a3458]">
                      {major.name}
                    </h2>
                    <span
                      aria-hidden="true"
                      className="font-sans text-[22px] leading-[29px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </div>
                </Link>
              ) : (
                <article
                  key={major.name}
                  className="flex flex-col gap-[17px]"
                >
                  <div className="relative h-[230px] sm:h-[320px] lg:h-[403px] w-full overflow-hidden bg-[#d1d9dd]/40">
                    <img
                      src={major.image}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = major.fallbackImage;
                      }}
                      alt={`Tim pengajar ${major.name}`}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-[12px]">
                    <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
                    <p className="font-dm-sans text-[12px] font-bold leading-[18px] tracking-[1.6px] text-[#0a3458]">
                      {label}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[#092641]">
                    <h2 className="font-newsreader text-[28px] font-medium leading-[35px] tracking-[-0.6px] lg:text-[38px] lg:leading-[46px]">
                      {major.name}
                    </h2>
                  </div>
                </article>
              );
            })}

            <Link href="/fasilitas" className="group flex flex-col gap-[17px]">
              <div className="relative h-[230px] sm:h-[320px] lg:h-[403px] w-full overflow-hidden bg-[#d1d9dd]/40">
                <img
                  src={facility.image}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_FACILITY.image;
                  }}
                  alt={facility.name}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex items-center gap-[12px]">
                <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
                <p className="font-dm-sans text-[12px] font-bold leading-[18px] tracking-[1.6px] text-[#0a3458]">
                  FASILITAS
                </p>
              </div>
              <div className="flex items-center justify-between text-[#092641]">
                <h2 className="font-newsreader text-[28px] font-medium leading-[35px] tracking-[-0.6px] lg:text-[38px] lg:leading-[46px] group-hover:text-[#0a3458]">
                  {facility.name}
                </h2>
                <span
                  aria-hidden="true"
                  className="font-sans text-[22px] leading-[29px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default JurusanPage;
