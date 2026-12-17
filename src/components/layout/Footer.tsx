import React, { FC } from "react";
import Link from "next/link";

const Footer: FC = () => {
  return (
    <footer className="bg-[#092641] text-white w-full">
      <div className="mx-auto max-w-[1440px] px-[22px] py-[39px] lg:px-[96px] lg:py-[64px] flex flex-col gap-[32px] lg:gap-[44px]">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-[32px]">
          <div className="w-full lg:w-[425px] flex flex-col gap-[18px]">
            <Link href="/" className="flex items-center gap-[12px] w-fit">
              <img
                src="/images/portal/lambang-smkn4.webp"
                alt="Lambang SMK Negeri 4 Mataram"
                width={54}
                height={54}
                loading="lazy"
                decoding="async"
                className="size-[40px] lg:size-[54px] object-contain"
              />
              <div className="flex flex-col gap-px whitespace-nowrap">
                <span className="font-newsreader font-medium text-[21px] leading-[23px] lg:text-[26px] lg:leading-[27px] tracking-[-0.5px] text-white">
                  SMK Negeri 4
                </span>
                <span className="font-dm-sans font-bold text-[10px] leading-[12px] tracking-[3px] lg:text-[12px] lg:leading-[15px] lg:tracking-[4px] text-[#ffcf63]">
                  MATARAM
                </span>
              </div>
            </Link>
            <p className="font-dm-sans font-normal text-[15px] leading-[24px] text-[#b5ccd8] max-w-[346px] lg:max-w-[340px]">
              Jl. Pendidikan No. 45, Dasan Agung Baru, Selaparang, Kota Mataram, NTB 83114
            </p>
            <a
              href="mailto:humassmekamtr@gmail.com"
              className="font-dm-sans font-medium text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors w-fit"
            >
              humassmekamtr@gmail.com
            </a>
          </div>

          <div className="flex items-start gap-[18px] lg:gap-[55px] lg:w-[580px]">
            <div className="w-[164px] lg:w-[154px] flex flex-col gap-[13px]">
              <h2 className="font-dm-sans font-bold text-[17px] leading-[22px] text-[#ffcf63]">
                Sekolah
              </h2>
              <Link href="/visi-misi" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Profil
              </Link>
              <Link href="/daftar-guru" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Guru dan staf
              </Link>
              <Link href="/fasilitas" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Fasilitas
              </Link>
              <Link href="/jurusan" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Jurusan
              </Link>
            </div>

            <div className="w-[164px] lg:w-[154px] flex flex-col gap-[13px]">
              <h2 className="font-dm-sans font-bold text-[17px] leading-[22px] text-[#ffcf63]">
                Informasi
              </h2>
              <Link href="/prestasi" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Prestasi
              </Link>
              <Link href="/pengumuman" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Pengumuman
              </Link>
              <Link href="/artikel" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Artikel
              </Link>
              <Link href="/ekstrakurikuler" className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors">
                Ekstrakurikuler
              </Link>
            </div>

            <div className="hidden lg:flex w-[154px] flex-col gap-[13px]">
              <h2 className="font-dm-sans font-bold text-[17px] leading-[22px] text-[#ffcf63]">
                Media sosial
              </h2>
              <a
                href="https://www.instagram.com/smkn4mtr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://www.facebook.com/smkn4mtrm"
                target="_blank"
                rel="noopener noreferrer"
                className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors"
              >
                Facebook
              </a>
              <a
                href="https://www.youtube.com/@media.smkn4mtr"
                target="_blank"
                rel="noopener noreferrer"
                className="font-dm-sans font-normal text-[15px] leading-[20px] text-white hover:text-[#ffcf63] transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="h-px w-full bg-[#35526d]" />
        <p className="font-dm-sans font-normal text-[13px] leading-[17px] text-[#b5ccd8]">
          © 2026 SMK Negeri 4 Mataram
        </p>
      </div>
    </footer>
  );
};

export default Footer;
