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
  status: "live" | "cached" | "unconfigured" | "fallback";
  syncedAt: string;
  cacheTtlSeconds: number;
  posts: InstagramPostItem[];
  note?: string;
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
    imageUrl: "/images/portal/hero-kuliner.png",
  },
  {
    id: "ig-fallback-2",
    format: "Carousel",
    rubric: "PERHOTELAN",
    title: "Simulasi layanan tamu dan tata graha berstandar hotel",
    caption:
      "Pembelajaran berbasis praktik langsung menyiapkan siswa Perhotelan menghadapi Praktik Kerja Lapangan di industri pariwisata NTB.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/jurusan-perhotelan.png",
  },
  {
    id: "ig-fallback-3",
    format: "Foto",
    rubric: "TATA BUSANA",
    title: "Produksi karya busana siap pakai di ruang praktik menjahit",
    caption:
      "Mulai dari pembuatan pola hingga penyelesaian akhir karya busana siswa SMKN 4 Mataram.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/fasilitas-busana.png",
  },
  {
    id: "ig-fallback-4",
    format: "Reel",
    rubric: "KESISWAAN",
    title: "Latihan rutin SMEKA Choir dan kegiatan pengembangan bakat siswa",
    caption:
      "Selain ruang praktik kejuruan, siswa aktif berkarya melalui berbagai kegiatan ekstrakurikuler di sekolah.",
    permalink: INSTAGRAM_URL,
    imageUrl: "/images/portal/smeka-choir.png",
  },
];

const CACHE_TTL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;

interface CacheEntry {
  posts: InstagramPostItem[];
  fetchedAt: number;
  syncedAt: string;
}

// shortcut: in-memory cache is per Node process and resets on restart, move to shared KV/Redis if running multiple replicas near Meta Graph rate limits
let memoryCache: CacheEntry | null = null;

export function resetInstagramFeedCache(): void {
  memoryCache = null;
}

export function safeInstagramPermalink(url?: string | null): string {
  const raw = typeof url === "string" ? url.trim() : "";
  if (!raw) return INSTAGRAM_URL;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === "https:" &&
      (parsed.hostname === "instagram.com" ||
        parsed.hostname === "www.instagram.com")
    ) {
      return parsed.toString();
    }
  } catch {
    // Fall back to default official profile URL
  }
  return INSTAGRAM_URL;
}

export function safeMediaUrl(
  url?: string | null,
  fallback = FALLBACK_INSTAGRAM_POSTS[0].imageUrl,
): string {
  const raw = typeof url === "string" ? url.trim() : "";
  if (!raw) return fallback;
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Fall back to safe local image
  }
  return fallback;
}

export function mapMediaFormat(raw?: string | null): InstagramPostFormat {
  if (raw === "VIDEO" || raw === "Reel") return "Reel";
  if (raw === "CAROUSEL_ALBUM" || raw === "Carousel") return "Carousel";
  return "Foto";
}

export function cleanInstagramCaption(raw?: string | null): string {
  const cleaned = (typeof raw === "string" ? raw : "")
    .replace(/#\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || "Dokumentasi kegiatan SMK Negeri 4 Mataram.";
}

export function deriveInstagramTitle(caption: string): string {
  const firstClause = caption.split(/[.!?\n]/)[0]?.trim() || caption.trim();
  if (!firstClause) return "Dokumentasi kegiatan SMK Negeri 4 Mataram";
  if (firstClause.length <= 78) return firstClause;
  return `${firstClause.slice(0, 77).trimEnd()}…`;
}

export function normalizeInstagramPosts(rawItems: unknown[]): InstagramPostItem[] {
  const normalized: InstagramPostItem[] = [];

  for (let idx = 0; idx < rawItems.length && normalized.length < 6; idx++) {
    const item = rawItems[idx];
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;

    if (typeof rec.platform === "string" && rec.platform !== "instagram") {
      continue;
    }

    const mediaType =
      typeof rec.media_type === "string"
        ? rec.media_type
        : typeof rec.mediaType === "string"
          ? rec.mediaType
          : typeof rec.format === "string"
            ? rec.format
            : undefined;
    const format = mapMediaFormat(mediaType);

    const rawCaption =
      typeof rec.caption === "string"
        ? rec.caption
        : typeof rec.title === "string"
          ? rec.title
          : "";
    const caption = cleanInstagramCaption(rawCaption);
    const title =
      typeof rec.title === "string" && rec.title.trim()
        ? cleanInstagramCaption(rec.title)
        : deriveInstagramTitle(caption);

    const fallbackImage =
      FALLBACK_INSTAGRAM_POSTS[normalized.length % FALLBACK_INSTAGRAM_POSTS.length]
        .imageUrl;

    const thumb =
      typeof rec.thumbnail_url === "string" ? rec.thumbnail_url : undefined;
    const media =
      typeof rec.media_url === "string"
        ? rec.media_url
        : typeof rec.mediaUrl === "string"
          ? rec.mediaUrl
          : typeof rec.imageUrl === "string"
            ? rec.imageUrl
            : undefined;

    const chosenImage = format === "Reel" ? thumb || media : media || thumb;
    const imageUrl = safeMediaUrl(chosenImage, fallbackImage);

    const permalink = safeInstagramPermalink(
      typeof rec.permalink === "string" ? rec.permalink : undefined,
    );
    const timestamp =
      typeof rec.timestamp === "string" && rec.timestamp.trim()
        ? rec.timestamp.trim()
        : undefined;
    const id =
      typeof rec.id === "string" && rec.id.trim()
        ? rec.id.startsWith("ig-")
          ? rec.id
          : `ig-${rec.id}`
        : `ig-item-${normalized.length + 1}`;
    const rubric =
      typeof rec.rubric === "string" && rec.rubric.trim()
        ? rec.rubric.trim()
        : undefined;

    normalized.push({
      id,
      format,
      title,
      caption,
      permalink,
      imageUrl,
      ...(timestamp ? { timestamp } : {}),
      ...(rubric ? { rubric } : {}),
    });
  }

  return normalized;
}

async function fetchJsonWithTimeout<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadInstagramFeed(
  env: NodeJS.ProcessEnv = process.env,
): Promise<InstagramFeedResponse> {
  const cacheTtlSeconds = CACHE_TTL_MS / 1000;
  const now = Date.now();

  const backendProxyUrl = env.BACKEND_SOCIAL_FEED_URL?.trim();
  if (backendProxyUrl) {
    try {
      const upstream = await fetchJsonWithTimeout<{
        status?: InstagramFeedResponse["status"];
        posts?: unknown[];
      }>(backendProxyUrl);
      if (Array.isArray(upstream.posts)) {
        const posts = normalizeInstagramPosts(upstream.posts);
        if (posts.length > 0) {
          const syncedAt = new Date().toISOString();
          memoryCache = { posts, fetchedAt: now, syncedAt };
          return {
            status: upstream.status ?? "live",
            syncedAt,
            cacheTtlSeconds,
            posts,
          };
        }
      }
    } catch {
      // Fall through to Meta Graph API / cache / fallback
    }
  }

  const token = env.META_PAGE_ACCESS_TOKEN?.trim();
  const igUserId = env.META_IG_USER_ID?.trim();
  const version = env.META_GRAPH_API_VERSION?.trim() || "v21.0";

  if (!token || !igUserId) {
    return {
      status: "unconfigured",
      syncedAt: new Date().toISOString(),
      cacheTtlSeconds,
      posts: FALLBACK_INSTAGRAM_POSTS,
      note: "Menampilkan arsip pilihan SMKN 4 Mataram. Setel META_IG_USER_ID dan META_PAGE_ACCESS_TOKEN untuk sinkronisasi langsung.",
    };
  }

  if (memoryCache && now - memoryCache.fetchedAt < CACHE_TTL_MS) {
    return {
      status: "cached",
      syncedAt: memoryCache.syncedAt,
      cacheTtlSeconds,
      posts: memoryCache.posts,
    };
  }

  try {
    const fields =
      "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
    const url = `https://graph.facebook.com/${encodeURIComponent(
      version,
    )}/${encodeURIComponent(
      igUserId,
    )}/media?fields=${fields}&limit=6&access_token=${encodeURIComponent(token)}`;
    const payload = await fetchJsonWithTimeout<{ data?: unknown[] }>(url);
    const items = Array.isArray(payload.data) ? payload.data : [];
    const posts = normalizeInstagramPosts(items);
    if (posts.length > 0) {
      const syncedAt = new Date().toISOString();
      memoryCache = { posts, fetchedAt: now, syncedAt };
      return {
        status: "live",
        syncedAt,
        cacheTtlSeconds,
        posts,
      };
    }
  } catch {
    // Fall through to stale cache or fallback
  }

  if (memoryCache) {
    return {
      status: "fallback",
      syncedAt: memoryCache.syncedAt,
      cacheTtlSeconds,
      posts: memoryCache.posts,
      note: "Menggunakan cache terakhir karena Meta Graph API gagal dijangkau.",
    };
  }

  return {
    status: "fallback",
    syncedAt: new Date().toISOString(),
    cacheTtlSeconds,
    posts: FALLBACK_INSTAGRAM_POSTS,
    note: "Menampilkan arsip unggahan karena Meta Graph API belum dapat dijangkau.",
  };
}
