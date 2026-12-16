import Head from 'next/head';
import { useRouter } from 'next/router';
import { IS_PREVIEW, canonicalUrl, hasActiveSearch } from '@/utils/site';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  /** Canonical path override, e.g. a published article slug path. Defaults to the current route. */
  path?: string;
}

const SEO: React.FC<SEOProps> = ({ 
  title = "SMKN 4 Mataram", 
  description = "Website Resmi SMKN 4 Mataram. Menjadi institusi unggul dalam mencetak lulusan yang kompeten, berkarakter, dan berdaya saing.",
  image = "/default-og.JPG", // Disarankan memiliki gambar cover default
  path
}) => {
  const { asPath } = useRouter();
  const pageTitle = title === "SMKN 4 Mataram" ? title : `${title} | SMKN 4 Mataram`;
  const url = canonicalUrl(path ?? asPath);
  const noindex = IS_PREVIEW || hasActiveSearch(asPath);

  return (
    <Head>
      <title key="title">{pageTitle}</title>
      <meta name="description" content={description} key="description" />
      <link rel="canonical" href={url} key="canonical" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" key="ogtype" />
      <meta property="og:url" content={url} key="ogurl" />
      <meta property="og:title" content={pageTitle} key="ogtitle" />
      <meta property="og:description" content={description} key="ogdesc" />
      <meta property="og:image" content={image} key="ogimage" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" key="twcard" />
      <meta property="twitter:url" content={url} key="twurl" />
      <meta property="twitter:title" content={pageTitle} key="twtitle" />
      <meta property="twitter:description" content={description} key="twdesc" />
      <meta property="twitter:image" content={image} key="twimage" />

      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content={noindex ? "noindex, follow" : "index, follow"} key="robots" />
    </Head>
  );
};

export default SEO;
