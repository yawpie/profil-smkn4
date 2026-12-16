import localFont from "next/font/local";

export const sourceSerif = localFont({
  src: "../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--font-source-serif",
  adjustFontFallback: "Times New Roman",
});

export const merriweatherSans = localFont({
  src: [
    { path: "../node_modules/@fontsource/merriweather-sans/files/merriweather-sans-latin-300-normal.woff2", weight: "300" },
    { path: "../node_modules/@fontsource/merriweather-sans/files/merriweather-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-merriweather-sans",
});

export const dmSerifText = localFont({
  src: "../node_modules/@fontsource/dm-serif-text/files/dm-serif-text-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-dm-serif-text",
  adjustFontFallback: "Times New Roman",
});
