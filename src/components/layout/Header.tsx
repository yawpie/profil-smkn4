import React, { FC, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Profil", href: "/visi-misi" },
  { label: "Jurusan", href: "/jurusan" },
  { label: "Fasilitas", href: "/fasilitas" },
  { label: "Kesiswaan", href: "/ekstrakurikuler" },
  { label: "Informasi", href: "/informasi" },
];

const QUICK_LINKS = [
  { label: "Daftar Guru", href: "/daftar-guru" },
  { label: "Staf Sekolah", href: "/daftar-staff" },
  { label: "Pengumuman", href: "/pengumuman" },
];

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/visi-misi") {
    return ["/visi-misi", "/daftar-guru", "/daftar-staff"].includes(pathname);
  }
  if (href === "/informasi") {
    return (
      pathname === "/informasi" ||
      pathname.startsWith("/pengumuman") ||
      pathname.startsWith("/artikel")
    );
  }
  if (href === "/ekstrakurikuler" && pathname.startsWith("/prestasi")) return true;
  return pathname.startsWith(href);
}

const Header: FC = () => {
  const { pathname, asPath } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [asPath]);

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-[#d1d9dd]/60">
      <div className="hidden lg:block bg-[#092641] text-white">
        <div className="mx-auto flex h-[38px] max-w-[1440px] items-center justify-between px-[96px] font-dm-sans text-[13px] font-medium leading-[17px]">
          <span>Kota Mataram, Nusa Tenggara Barat</span>
          <div className="flex items-center gap-[28px]">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#ffcf63] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-[74px] lg:h-[94px] max-w-[1440px] items-center justify-between px-[22px] lg:px-[96px]">
        <Link href="/" className="flex items-center gap-[12px] shrink-0">
          <img
            src="/images/portal/lambang-smkn4.webp"
            alt="Lambang SMK Negeri 4 Mataram"
            width={54}
            height={54}
            decoding="async"
            className="size-[40px] lg:size-[54px] object-contain"
          />
          <div className="flex flex-col gap-px whitespace-nowrap">
            <span className="font-newsreader font-medium text-[21px] leading-[23px] lg:text-[26px] lg:leading-[27px] tracking-[-0.5px] text-[#092641]">
              SMK Negeri 4
            </span>
            <span className="font-dm-sans font-bold text-[10px] leading-[12px] tracking-[3px] lg:text-[12px] lg:leading-[15px] lg:tracking-[4px] text-[#0a3458]">
              MATARAM
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-4 xl:gap-[35px]">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col gap-[6px] pt-[9px]"
              >
                <span
                  className={`font-dm-sans text-[16px] leading-[21px] text-[#092641] whitespace-nowrap ${
                    active ? "font-bold" : "font-medium"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`h-[3px] w-full transition-colors ${
                    active
                      ? "bg-[#da9e29]"
                      : "bg-transparent group-hover:bg-[#da9e29]/40"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <Link
          href="/kontak"
          className="hidden lg:inline-flex bg-[#092641] hover:bg-[#0a3458] transition-colors text-white h-[50px] px-[20px] items-center gap-[24px] shrink-0"
        >
          <span className="font-dm-sans font-bold text-[15px] leading-[20px]">
            Kontak
          </span>
          <span aria-hidden="true" className="font-sans text-[20px] leading-[26px]">
            ↗
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="lg:hidden inline-flex items-center gap-[12px] text-[#092641] py-2"
        >
          <span className="font-dm-sans font-bold text-[14px] leading-[18px]">
            {open ? "Tutup" : "Menu"}
          </span>
          <span aria-hidden="true" className="font-sans text-[19px] leading-[25px]">
            {open ? "✕" : "↗"}
          </span>
        </button>
      </div>

      {open && (
        <nav
          aria-label="Navigasi seluler"
          className="lg:hidden max-h-[calc(100dvh-75px)] overflow-y-auto bg-[#092641] text-white px-[22px] py-6 border-t border-[#35526d]"
        >
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`block py-1 font-dm-sans text-[16px] ${
                      active ? "font-bold text-[#ffcf63]" : "font-medium text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="my-4 h-px w-full bg-[#35526d]" />
          <ul className="flex flex-col gap-2.5 text-[14px] text-[#b5ccd8]">
            {[...QUICK_LINKS, { label: "Prestasi", href: "/prestasi" }, { label: "Artikel", href: "/artikel" }].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <Link
              href="/kontak"
              onClick={() => setOpen(false)}
              className="bg-[#ffcf63] text-[#092641] h-[46px] px-[20px] inline-flex items-center gap-[20px] font-dm-sans font-bold text-[15px]"
            >
              <span>Kontak</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
