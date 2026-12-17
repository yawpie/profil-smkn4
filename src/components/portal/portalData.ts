export type PortalMajorItem = {
  id?: string;
  name: string;
  image: string;
};

export type PortalStats = {
  majors: number;
  teachers: number;
  extracurriculars: number;
  achievements: number;
};

export type PortalAchievementItem = {
  id: string;
  title: string;
  description: string;
  publishDate: string;
};

export const FALLBACK_MAJORS: PortalMajorItem[] = [
  { name: "Kuliner", image: "/images/portal/jurusan-kuliner.webp" },
  { name: "Perhotelan", image: "/images/portal/jurusan-perhotelan.webp" },
  { name: "Busana", image: "/images/portal/jurusan-busana.webp" },
  { name: "Usaha Layanan Wisata", image: "/images/portal/jurusan-ulw.webp" },
  {
    name: "Tata Kecantikan & Spa",
    image: "/images/portal/jurusan-kecantikan.webp",
  },
];

export function resolveMajorFallbackImage(name: string, index: number): string {
  const lower = name.toLowerCase();
  if (lower.includes("kuliner") || lower.includes("boga"))
    return "/images/portal/jurusan-kuliner.webp";
  if (lower.includes("hotel")) return "/images/portal/jurusan-perhotelan.webp";
  if (lower.includes("busana")) return "/images/portal/jurusan-busana.webp";
  if (lower.includes("wisata") || lower.includes("ulw"))
    return "/images/portal/jurusan-ulw.webp";
  if (lower.includes("kecantikan") || lower.includes("spa"))
    return "/images/portal/jurusan-kecantikan.webp";
  return FALLBACK_MAJORS[index % FALLBACK_MAJORS.length].image;
}

export const FALLBACK_STATS: PortalStats = {
  majors: 5,
  teachers: 47,
  extracurriculars: 12,
  achievements: 12,
};

export const FALLBACK_ACHIEVEMENTS: PortalAchievementItem[] = [
  {
    id: "",
    title: "Olahraga",
    description: "Kejuaraan Daerah Karate Mayura Cup 3 Kota Mataram 2026",
    publishDate: "2026-02-07",
  },
  {
    id: "",
    title: "Kuliner",
    description: "Lomba Masak Tingkat SMA/SMK",
    publishDate: "2026-01-31",
  },
  {
    id: "",
    title: "Umum",
    description: "Putri Kreasi Nusantara",
    publishDate: "2025-12-22",
  },
];

export const FALLBACK_EXTRACURRICULAR = {
  id: "",
  name: "SMEKA Choir",
  description:
    "Suka bernyanyi? Kenali tim paduan suara sekolah dan temukan kegiatan lain yang sesuai dengan minatmu.",
  image: "/images/portal/smeka-choir.webp",
};

export const FALLBACK_FACILITY = {
  name: "Ruang praktik busana",
  image: "/images/portal/fasilitas-busana.webp",
};

export const ID_MONTHS_SHORT = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MEI",
  "JUN",
  "JUL",
  "AGU",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];

export function formatPortalDate(dateStr: string): string {
  if (!dateStr) return "";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (dateOnly) {
    const year = dateOnly[1];
    const monthIdx = Number(dateOnly[2]) - 1;
    const day = dateOnly[3];
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${day} ${ID_MONTHS_SHORT[monthIdx]} ${year}`;
    }
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "";
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const month = ID_MONTHS_SHORT[parsed.getUTCMonth()];
  return `${day} ${month} ${parsed.getUTCFullYear()}`;
}

export function formatAchievementMeta(
  publishDate: string,
  category: string,
): string {
  const datePart = formatPortalDate(publishDate);
  const cat = category.trim().toUpperCase();
  if (datePart && cat) return `${datePart}     /     ${cat}`;
  return datePart || cat;
}

export function stripHtml(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function photoUrl(src?: string | null) {
  return (
    src?.replace(
      "http://imagestorage.smkn4mtr.sch.id/",
      "https://imagestorage.smkn4mtr.sch.id/",
    ) || ""
  );
}
export function majorName(name: string) {
  return (
    FALLBACK_MAJORS.find(
      (m) => m.name.toLowerCase() === name.trim().toLowerCase(),
    )?.name ?? name.trim()
  );
}
export function orderedMajors<T extends { name: string }>(data: T[]) {
  const rank = (v: T) =>
    FALLBACK_MAJORS.findIndex((m) => m.name === majorName(v.name)) + 1 || 99;
  return [...data].sort((a, b) => rank(a) - rank(b));
}
export function facilityName(name: string) {
  return /garment tata bus(a)?na/i.test(name) ? FALLBACK_FACILITY.name : name;
}
