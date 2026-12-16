import Head from 'next/head';
import { useRouter } from 'next/router';
import { SITE_ORIGIN, IS_PREVIEW, canonicalUrl, hasActiveSearch } from '@/utils/site';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  /** Canonical path override, e.g. a published article slug path. Defaults to the current route. */
  path?: string;
}

const SEO: React.FC<SEOProps> = ({ 
  title = "SMKN 4 Mataram", 
  description = "Website Resmi SMKN 4 Mataram. Menjadi institusi unggul dalam mencetak lulusan yang kompeten, berkarakter, dan berdaya saing.",
  image = "/og-default.jpg",
  imageAlt,
  type = "website",
  path
}) => {
  const { asPath } = useRouter();
  const pageTitle = title === "SMKN 4 Mataram" ? title : `${title} | SMKN 4 Mataram`;
  const url = canonicalUrl(path ?? asPath);
  const imageUrl = /^https?:\/\//.test(image) ? image : SITE_ORIGIN + (image.startsWith("/") ? "" : "/") + image;
  const noindex = IS_PREVIEW || hasActiveSearch(asPath);

  return (
    <Head>
      <title key="title">{pageTitle}</title>
      <meta name="description" content={description} key="description" />
      <link rel="canonical" href={url} key="canonical" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} key="ogtype" />
      <meta property="og:site_name" content="SMKN 4 Mataram" key="ogsite" />
      <meta property="og:locale" content="id_ID" key="oglocale" />
      <meta property="og:url" content={url} key="ogurl" />
      <meta property="og:title" content={pageTitle} key="ogtitle" />
      <meta property="og:description" content={description} key="ogdesc" />
      <meta property="og:image" content={imageUrl} key="ogimage" />
      <meta property="og:image:alt" content={imageAlt ?? pageTitle} key="ogimagealt" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" key="twcard" />
      <meta name="twitter:url" content={url} key="twurl" />
      <meta name="twitter:title" content={pageTitle} key="twtitle" />
      <meta name="twitter:description" content={description} key="twdesc" />
      <meta name="twitter:image" content={imageUrl} key="twimage" />
      <meta name="twitter:image:alt" content={imageAlt ?? pageTitle} key="twimagealt" />

      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content={noindex ? "noindex, follow" : "index, follow"} key="robots" />
    </Head>
  );
};

export default SEO;
