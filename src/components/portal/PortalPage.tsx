import Link from "next/link";
import type { ReactNode } from "react";
import SEO from "@/components/SEO";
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
};

export default function PortalPage({
  title,
  category,
  children,
  description,
  image,
  canonicalPath,
  type,
}: PageProps) {
  return (
    <MainLayout>
      <SEO
        title={title}
        description={description}
        image={image}
        path={canonicalPath}
        type={type}
      />
      <PageHeaderBanner eyebrow={category} title={title} />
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
