import Link from "next/link";
import type { ReactNode } from "react";
import { useRouter } from "next/router";
import SEO from "@/components/SEO";
import JsonLd from "@/components/JsonLd";
import { SCHOOL, SITE_ORIGIN, breadcrumbLd, canonicalUrl } from "@/utils/site";
import MainLayout from "@/components/layout/MainLayout";
import PageHeaderBanner from "./PageHeaderBanner";

type PageProps = {
  title: string;
  category: string;
  children: ReactNode;
  description?: string;
  image?: string;
  canonicalPath?: string;
  type?: "website" | "article";
  /** Parent list page; enables the visible breadcrumb and BreadcrumbList on detail pages. */
  parent?: { name: string; path: string };
  /** Published article data; enables Article JSON-LD. */
  article?: { published?: string | null; author?: string | null };
};

export default function PortalPage({
  title,
  category,
  children,
  description,
  image,
  canonicalPath,
  type,
  parent,
  article,
}: PageProps) {
  const { asPath } = useRouter();
  const self = canonicalPath ?? asPath;
  const crumbs = parent
    ? [{ name: "Beranda", path: "/" }, parent, { name: title, path: self }]
    : null;
  return (
    <MainLayout>
      <SEO
        title={title}
        description={description}
        image={image}
        path={canonicalPath}
        type={type}
      />
      {crumbs && <JsonLd id="breadcrumb" data={breadcrumbLd(crumbs)} />}
      {article && (
        <JsonLd
          id="article"
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            mainEntityOfPage: canonicalUrl(self),
            ...(article.published && { datePublished: article.published }),
            ...(image && {
              image: /^https?:\/\//.test(image) ? image : SITE_ORIGIN + image,
            }),
            author: article.author
              ? { "@type": "Person", name: article.author }
              : { "@type": "Organization", name: SCHOOL.name },
            publisher: { "@type": "School", "@id": SCHOOL["@id"], name: SCHOOL.name },
          }}
        />
      )}
      <PageHeaderBanner eyebrow={category} title={title} />
      {crumbs && (
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[1440px] px-[22px] pt-4 text-sm lg:px-[96px]"
        >
          <ol className="flex flex-wrap gap-x-2">
            {crumbs.map((c, i) => (
              <li key={c.path}>
                {i < crumbs.length - 1 ? (
                  <>
                    <Link href={c.path} className="underline">
                      {c.name}
                    </Link>{" "}
                    /
                  </>
                ) : (
                  <span aria-current="page">{c.name}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="portal">{children}</div>
    </MainLayout>
  );
}

export function Action({
  href,
  children,
  tone = "",
}: {
  href: string;
  children: ReactNode;
  tone?: "gold" | "navy" | "";
}) {
  return (
    <Link className={"portal-action " + tone} href={href}>
      {children}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
