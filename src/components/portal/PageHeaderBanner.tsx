import React, { FC } from "react";

interface PageHeaderBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

const PageHeaderBanner: FC<PageHeaderBannerProps> = ({
  eyebrow = "SMK NEGERI 4 MATARAM",
  title,
  subtitle,
}) => {
  return (
    <section className="w-full bg-[#092641]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-[20px] px-[22px] py-9 lg:px-[96px] lg:py-[58px]">
        <div className="flex items-center gap-[12px]">
          <span className="h-[2px] w-[30px] shrink-0 bg-[#ffcf63]" />
          <p className="font-dm-sans text-[12px] font-bold leading-[18px] tracking-[1.6px] text-[#ffcf63] uppercase">
            {eyebrow}
          </p>
        </div>
        <h1 className="font-newsreader text-[41px] font-medium leading-[50px] tracking-[-1.4px] text-white lg:text-[76px] lg:leading-[82px]">
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-[346px] font-dm-sans text-[16px] font-normal leading-[24px] text-white lg:max-w-[710px] lg:text-[19px] lg:leading-[30px]">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
};

export default PageHeaderBanner;
