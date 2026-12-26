import type { Metadata } from "next";
import localFont from "next/font/local";
import { previewImages, siteUrl } from "@/site";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./global.css";

const jersey = localFont({
  src: "../../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2",
  weight: "400",
  variable: "--pixel",
});

const title = "Chronicular — Daily History Game";
const description = "Find your favourite figures their place in history.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: "Seven historical figures, one timeline. Place them in order of birth in this daily pixel art puzzle.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Chronicular",
    locale: "en_GB",
    url: "/",
    title,
    description,
    images: previewImages,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [previewImages[0]],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jersey.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
