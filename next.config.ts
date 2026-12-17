import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  async headers() {
    // Preview builds only (NEXT_PUBLIC_SITE_ENV=preview); robots.txt stays open so crawlers can read this.
    if (process.env.NEXT_PUBLIC_SITE_ENV !== "preview") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  images: {
    remotePatterns: [
      ...[
        "images.unsplash.com",
        "placehold.co",
        "picsum.photos",
        "cdn.pixabay.com",
        "i.pravatar.cc",
        "via.placeholder.com",
        "imagestorage.smkn4mtr.sch.id",
        "localhost",
      ].map((hostname) => ({ hostname })),
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
    dangerouslyAllowSVG: true,
    // unoptimized:true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  webpack(config, options) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ["@svgr/webpack"],
    });

    return config;
  },
};

export default nextConfig;
