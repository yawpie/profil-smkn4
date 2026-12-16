import Head from "next/head";
import Link from "next/link";
import PortalPage, { Action } from "@/components/portal/PortalPage";

const LINKS = [
  { href: "/jurusan", label: "Jurusan" },
  { href: "/informasi", label: "Informasi sekolah" },
  { href: "/artikel", label: "Artikel" },
  { href: "/pengumuman", label: "Pengumuman" },
  { href: "/prestasi", label: "Prestasi siswa" },
  { href: "/ekstrakurikuler", label: "Ekstrakurikuler" },
];

export default function NotFoundPage() {
  return (
    <PortalPage
      category="404"
      title="Halaman tidak ditemukan"
      description="Halaman yang Anda cari tidak tersedia atau telah dipindahkan di website resmi SMKN 4 Mataram."
    >
      <Head>
        <meta name="robots" content="noindex, follow" key="robots" />
      </Head>
      <div className="paper">
        <section className="column">
          <p className="label">Kesalahan 404</p>
          <h2>Maaf, halaman tidak tersedia</h2>
          <p className="copy">
            Tautan yang Anda buka mungkin sudah berubah, dihapus, atau alamatnya
            kurang tepat. Anda dapat kembali ke beranda atau membuka halaman
            utama berikut.
          </p>
          <Action href="/" tone="navy">
            Kembali ke beranda
          </Action>
          <nav
            aria-label="Tautan alternatif"
            className="flex flex-wrap gap-x-6 gap-y-3 border-t border-[#d1d9dd] pt-6"
          >
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="font-bold text-[#092641] underline underline-offset-4 hover:text-[#0a3458]"
              >
                {label}
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </PortalPage>
  );
}
