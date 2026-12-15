import { useState } from "react";
import { photoUrl } from "./portalData";
export default function Photo({
  src,
  alt,
  fallback,
  ratio = "aspect-[3/2]",
}: {
  src?: string | null;
  alt: string;
  fallback?: string;
  ratio?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const url = [photoUrl(src), fallback].find((v) => v && !failed.includes(v));
  return url ? (
    <img
      src={url}
      alt={alt}
      className={"w-full object-cover " + ratio}
      onError={() => setFailed([...failed, url])}
    />
  ) : null;
}
