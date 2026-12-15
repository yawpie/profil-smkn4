import React, { FC, useEffect, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/layout/MainLayout";
import SEO from "@/components/SEO";
import PageHeaderBanner from "@/components/portal/PageHeaderBanner";
import {
  FALLBACK_FACILITY,
  FALLBACK_MAJORS,
  resolveMajorFallbackImage,
} from "@/components/portal/portalData";
import type { FacilitiesApiEnvelope } from "@/types/Facility";
import type { MajorsApiEnvelope } from "@/types/Major";
import { apiGet } from "@/utils/apiClient";

type MajorCardItem = {
  id?: string;
  name: string;
  image: string;
  fallbackImage: string;
};

function normalizeFacilityTitle(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return FALLBACK_FACILITY.name;
  if (trimmed === trimmed.toUpperCase()) {
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }
  return trimmed;
}

const JurusanPage: FC = () => {
  const [majors, setMajors] = useState<MajorCardItem[]>(
    FALLBACK_MAJORS.map((m) => ({ ...m, fallbackImage: m.image }))
  );
  const [facility, setFacility] = useState(FALLBACK_FACILITY);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const [majorsRes, facilitiesRes] = await Promise.allSettled([
        apiGet<MajorsApiEnvelope>("/majors?page=1&limit=20"),
        apiGet<FacilitiesApiEnvelope>("/facilities?page=1&limit=20"),
      ]);

      if (!active) return;

      if (
        majorsRes.status === "fulfilled" &&
        Array.isArray(majorsRes.value.data) &&
        majorsRes.value.data.length > 0
      ) {
        setMajors(
          majorsRes.value.data.map((m, i) => {
            const fallback = resolveMajorFallbackImage(m.name, i);
            return {
              id: m.id,
              name: m.name,
              image: m.image_url || fallback,
              fallbackImage: fallback,
            };
          })
        );
      }

      if (
        facilitiesRes.status === "fulfilled" &&
        Array.isArray(facilitiesRes.value.data) &&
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
        setFacility({
          name: normalizeFacilityTitle(picked.name),
          image: picked.image_url || FALLBACK_FACILITY.image,
        });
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
        title="Pilihan Jurusan"
        description="Kenali lima program keahlian dan tim pengajarnya di SMK Negeri 4 Mataram."
      />

      <PageHeaderBanner
        title="Pilihan jurusan"
        subtitle="Kenali lima program keahlian dan tim pengajarnya."
      />

      <section className="w-full bg-[#f8f6ef]">
        <div className="mx-auto max-w-[1440px] px-[22px] py-[40px] lg:px-[96px] lg:py-[74px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-[40px] gap-y-[36px] lg:gap-y-[54px]">
            {majors.map((major, index) => (
              <Link
                key={major.id || major.name}
                href={major.id ? `/jurusan/${major.id}` : "/jurusan"}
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
                    {`JURUSAN ${String(index + 1).padStart(2, "0")}`}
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
            ))}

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
