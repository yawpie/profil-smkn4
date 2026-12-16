import React, { type FC, useEffect, useState } from "react";
import { apiGet } from "@/utils/apiClient";
import {
  FALLBACK_INSTAGRAM_POSTS,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  type InstagramFeedResponse,
  type InstagramPostItem,
} from "@/utils/instagramFeed";
import { formatPortalDate } from "./portalData";

function formatInstagramMeta(
  post: InstagramPostItem,
  includeFormat = false,
): string {
  const datePart = post.timestamp ? formatPortalDate(post.timestamp) : "";
  if (includeFormat) {
    const tagPart = post.format.toUpperCase();
    if (datePart) return `${tagPart}     /     ${datePart}`;
    if (post.rubric) return `${tagPart}     /     ${post.rubric.toUpperCase()}`;
    return tagPart;
  }
  if (datePart) return `${datePart}     /     @SMKN4MTR`;
  return `${(post.rubric || "INSTAGRAM").toUpperCase()}     /     @SMKN4MTR`;
}

const InstagramSection: FC = () => {
  const [posts, setPosts] = useState<InstagramPostItem[]>(
    FALLBACK_INSTAGRAM_POSTS,
  );

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        // shortcut: the localhost dev stack uses fixed ports, configure the feed origin if they vary.
        const localApi =
          process.env.NODE_ENV === "development" && window.location.origin === "http://localhost:3000"
            ? "http://localhost:3001"
            : undefined;
        const data = await apiGet<InstagramFeedResponse>("/social-feed", localApi);
        if (!active || !Array.isArray(data?.posts) || data.posts.length === 0) {
          return;
        }
        setPosts(data.posts.slice(0, 4));
      } catch {
        // Keep curated fallback posts when feed endpoint is unreachable
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const lead = posts[0] ?? FALLBACK_INSTAGRAM_POSTS[0];
  const secondary = posts.slice(1, 4);

  return (
    <section
      id="instagram"
      aria-labelledby="instagram-heading"
      className="w-full bg-[#f8f6ef]"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-[28px] lg:gap-[36px] px-[22px] py-[46px] lg:px-[96px] lg:py-[86px]">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-[20px]">
          <div className="flex flex-col gap-[16px]">
            <div className="flex items-center gap-[12px]">
              <span className="h-[2px] w-[30px] shrink-0 bg-[#ac7320]" />
              <p className="font-dm-sans font-bold text-[12px] leading-[18px] tracking-[1.6px] text-[#0a3458]">
                INSTAGRAM SEKOLAH
              </p>
            </div>
            <h2
              id="instagram-heading"
              className="font-newsreader font-medium text-[38px] leading-[43px] lg:text-[55px] lg:leading-[60px] tracking-[-1.3px] text-[#092641]"
            >
              Keseharian di{" "}
              <span className="italic font-normal text-[#0a3458]">
                {INSTAGRAM_HANDLE}
              </span>
            </h2>
            <p className="font-dm-sans font-normal text-[15px] leading-[23px] lg:text-[17px] lg:leading-[26px] text-[#526679] max-w-[560px]">
              Dokumentasi kegiatan praktik, karya siswa, dan suasana belajar
              terbaru dari akun resmi SMK Negeri 4 Mataram.
            </p>
          </div>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex bg-[#092641] hover:bg-[#0a3458] transition-colors text-white h-[50px] px-[20px] items-center gap-[20px] shrink-0"
          >
            <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
              Kunjungi {INSTAGRAM_HANDLE}
            </span>
            <span
              aria-hidden="true"
              className="font-sans text-[20px] leading-[26px]"
            >
              ↗
            </span>
          </a>
        </div>

        <div className="border-t border-[#d1d9dd] pt-[28px] lg:pt-[36px] grid grid-cols-1 lg:grid-cols-12 gap-[32px] lg:gap-[48px] items-start">
          <a
            href={lead.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="group lg:col-span-6 flex flex-col gap-[16px]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#d1d9dd]/40">
              <img
                src={lead.imageUrl}
                alt={lead.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_INSTAGRAM_POSTS[0].imageUrl;
                }}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute left-[14px] top-[14px] bg-[#092641] px-[10px] py-[4px] font-dm-sans text-[11px] font-bold leading-[15px] tracking-[1.4px] uppercase text-[#ffcf63]">
                {lead.format}
              </span>
            </div>

            <p className="font-dm-sans font-bold text-[12px] leading-[17px] tracking-[1px] text-[#526679] whitespace-pre-wrap uppercase">
              {`01     /     ${formatInstagramMeta(lead)}`}
            </p>

            <h3 className="font-newsreader font-medium text-[26px] leading-[32px] lg:text-[32px] lg:leading-[39px] tracking-[-0.4px] text-[#092641] group-hover:text-[#0a3458] line-clamp-2">
              {lead.title}
            </h3>

            <p className="font-dm-sans font-normal text-[15px] leading-[23px] lg:text-[16px] lg:leading-[25px] text-[#526679] line-clamp-2">
              {lead.caption}
            </p>

            <span className="inline-flex items-center gap-[10px] font-dm-sans font-bold text-[14px] leading-[19px] text-[#092641]">
              <span>Lihat di Instagram</span>
              <span
                aria-hidden="true"
                className="font-sans text-[18px] leading-[24px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </a>

          <div className="lg:col-span-6 flex flex-col border-t border-[#d1d9dd] lg:border-t-0">
            {secondary.length === 0 ? (
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-[16px] py-[18px] lg:pt-0 border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.03]"
              >
                <span className="font-newsreader font-medium text-[22px] leading-[28px] text-[#092641] group-hover:text-[#0a3458]">
                  Lihat seluruh galeri kegiatan di Instagram {INSTAGRAM_HANDLE}
                </span>
                <span
                  aria-hidden="true"
                  className="font-sans text-[19px] leading-[25px] text-[#0a3458] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            ) : (
              secondary.map((post, idx) => (
                <a
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-[16px] sm:gap-[20px] py-[18px] first:lg:pt-0 border-b border-[#d1d9dd] transition-colors hover:bg-[#092641]/[0.03]"
                >
                  <div className="relative size-[92px] sm:size-[112px] lg:size-[120px] shrink-0 overflow-hidden bg-[#d1d9dd]/40">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          FALLBACK_INSTAGRAM_POSTS[
                            (idx + 1) % FALLBACK_INSTAGRAM_POSTS.length
                          ].imageUrl;
                      }}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                    <p className="font-dm-sans font-bold text-[11px] lg:text-[12px] leading-[17px] tracking-[1px] text-[#526679] whitespace-pre-wrap uppercase">
                      {`${String(idx + 2).padStart(2, "0")}     /     ${formatInstagramMeta(post, true)}`}
                    </p>
                    <h3 className="font-newsreader font-medium text-[20px] leading-[25px] lg:text-[24px] lg:leading-[30px] tracking-[-0.3px] text-[#092641] group-hover:text-[#0a3458] line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="hidden sm:line-clamp-1 font-dm-sans font-normal text-[14px] leading-[21px] text-[#526679]">
                      {post.caption}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden sm:inline font-sans text-[19px] leading-[25px] text-[#0a3458] shrink-0 pt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              ))
            )}
          </div>
        </div>

        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="lg:hidden inline-flex bg-[#092641] hover:bg-[#0a3458] transition-colors text-white h-[50px] px-[20px] items-center justify-between w-full sm:w-fit sm:gap-[20px]"
        >
          <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
            Kunjungi {INSTAGRAM_HANDLE}
          </span>
          <span
            aria-hidden="true"
            className="font-sans text-[20px] leading-[26px]"
          >
            ↗
          </span>
        </a>
      </div>
    </section>
  );
};

export default InstagramSection;
