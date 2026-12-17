import type { GetServerSidePropsContext } from "next";
import { IS_PREVIEW, SITE_ORIGIN } from "@/utils/site";

// Preview stays crawlable so crawlers can read X-Robots-Tag: noindex; only production advertises the sitemap.
export function getServerSideProps({ res }: GetServerSidePropsContext) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end(
    "User-agent: *\nAllow: /\n" +
      (IS_PREVIEW ? "" : "\nSitemap: " + SITE_ORIGIN + "/sitemap.xml\n"),
  );
  return { props: {} };
}

export default function Robots() {
  return null;
}
