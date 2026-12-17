import Head from "next/head";

/** Renders JSON-LD in <head>. `<` is escaped so CMS text cannot close the script tag. */
export default function JsonLd({ data, id }: { data: object; id: string }) {
  return (
    <Head>
      <script
        type="application/ld+json"
        key={id}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
      />
    </Head>
  );
}
