import { useState } from "react";
import Image from "next/image";
import { photoUrl } from "./portalData";

const OPTIMIZED_HOSTS = new Set([
  "images.unsplash.com",
  "placehold.co",
  "picsum.photos",
  "cdn.pixabay.com",
  "i.pravatar.cc",
  "via.placeholder.com",
  "imagestorage.smkn4mtr.sch.id",
  "localhost",
]);

function canOptimizeImage(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) {
    return !/\.svg(?:$|\?)/i.test(url);
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    if (/\.svg(?:$|\?)/i.test(parsed.pathname)) return false;
    const host = parsed.hostname.toLowerCase();
    if (OPTIMIZED_HOSTS.has(host)) return true;
    return (
      parsed.protocol === "https:" &&
      (host.endsWith(".cdninstagram.com") || host.endsWith(".fbcdn.net"))
    );
  } catch {
    return false;
  }
}

export default function Photo({
  src,
  alt,
  fallback,
  ratio = "aspect-[3/2]",
  sizes,
  priority = false,
}: {
  src?: string | null;
  alt: string;
  fallback?: string;
  ratio?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const url = [photoUrl(src), fallback].find((v) => v && !failed.includes(v));
  if (!url) return null;

  const isAvatar = ratio.includes("inset-0");
  const resolvedSizes =
    sizes ??
    (isAvatar
      ? "52px"
      : ratio.includes("max-h-")
        ? "(min-width: 1024px) 864px, 100vw"
        : "(min-width: 1024px) 620px, 100vw");
  const fitClass = ratio.includes("object-") ? "" : "object-cover ";

  return (
    <Image
      src={url}
      alt={alt}
      width={isAvatar ? 104 : 1200}
      height={isAvatar ? 104 : 800}
      sizes={resolvedSizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      unoptimized={!canOptimizeImage(url)}
      className={"w-full " + fitClass + ratio}
      onError={() =>
        setFailed((prev) => (prev.includes(url) ? prev : [...prev, url]))
      }
    />
  );
}
