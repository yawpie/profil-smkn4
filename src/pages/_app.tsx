import "@/styles/globals.css";
import type { AppProps } from "next/app";
import SEO from "@/components/SEO";
import { merriweatherSans, sourceSerif, newsreader, dmSans } from "../fonts";
// import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useRouter } from "next/router";
import JsonLd from "@/components/JsonLd";
import { SCHOOL, SITE_ORIGIN } from "@/utils/site";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Check if the current route is a dashboard route or predashboard
  const isDashboardRoute =
    router.pathname.startsWith("/dashboard") ||
    router.pathname === "/predashboard";
  // console.log("isDashboardRoute: "+isDashboardRoute);

  return (
    <>
      <SEO />
      {router.pathname === "/" && (
        <JsonLd
          id="home"
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": SITE_ORIGIN + "/#website",
                url: SITE_ORIGIN + "/",
                name: SCHOOL.name,
                inLanguage: "id-ID",
                publisher: { "@id": SCHOOL["@id"] },
              },
              SCHOOL,
            ],
          }}
        />
      )}
      {/* <AuthProvider> */}
        <div
          className={`${merriweatherSans.variable} ${sourceSerif.variable} ${newsreader.variable} ${dmSans.variable} font-dm-sans text-[#092641] bg-white`}
        >
          {isDashboardRoute ? (
            <ProtectedRoute>
              <Component {...pageProps} />
            </ProtectedRoute>
          ) : (
            <Component {...pageProps} />
          )}
        </div>
      {/* </AuthProvider> */}
    </>
  );
}
