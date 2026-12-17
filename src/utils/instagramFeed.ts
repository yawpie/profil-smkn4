export const INSTAGRAM_HANDLE = "@smkn4mtr";
export const INSTAGRAM_URL = "https://www.instagram.com/smkn4mtr";

export type InstagramPostFormat = "Foto" | "Carousel" | "Reel";

export interface InstagramPostItem {
  id: string;
  format: InstagramPostFormat;
  title: string;
  caption: string;
  permalink: string;
  imageUrl: string;
  timestamp?: string;
  rubric?: string;
}

export interface InstagramFeedResponse {
  message: "success";
  status: "live" | "cached" | "stale" | "unconfigured";
  syncedAt: string | null;
  cacheTtlSeconds: number;
  posts: InstagramPostItem[];
}

export const FALLBACK_INSTAGRAM_POSTS: InstagramPostItem[] = [
  {
    id: "ig-fallback-1",
    format: "Foto",
    rubric: "PRAKTIK KULINER",
    title: "Praktik pengolahan hidangan Nusantara dan pastry di dapur kuliner",
    caption:
      "Siswa program keahlian Kuliner mengasah teknik memasak, penyajian, dan standar kebersihan dapur industri bersama guru produktif.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/hero-kuliner-960.webp",
  },
  {
    id: "ig-fallback-2",
    format: "Carousel",
    rubric: "PERHOTELAN",
    title: "Simulasi layanan tamu dan tata graha berstandar hotel",
    caption:
      "Pembelajaran berbasis praktik langsung menyiapkan siswa Perhotelan menghadapi Praktik Kerja Lapangan di industri pariwisata NTB.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/jurusan-perhotelan.webp",
  },
  {
    id: "ig-fallback-3",
    format: "Foto",
    rubric: "TATA BUSANA",
    title: "Produksi karya busana siap pakai di ruang praktik menjahit",
    caption:
      "Mulai dari pembuatan pola hingga penyelesaian akhir karya busana siswa SMKN 4 Mataram.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/fasilitas-busana.webp",
  },
  {
    id: "ig-fallback-4",
    format: "Reel",
    rubric: "KESISWAAN",
    title: "Latihan rutin SMEKA Choir dan kegiatan pengembangan bakat siswa",
    caption:
      "Selain ruang praktik kejuruan, siswa aktif berkarya melalui berbagai kegiatan ekstrakurikuler di sekolah.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/smeka-choir.webp",
  },
];
