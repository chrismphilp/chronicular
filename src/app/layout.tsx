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

const title = "Chronicular | Daily History Game";
const socialDescription = "Find your favourite figures their place in history.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: "Who was born first, Einstein or Churchill? Use the clues to put seven famous people in order of birth. Play a new puzzle every day.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Chronicular",
    locale: "en_GB",
    url: "/",
    title,
    description: socialDescription,
    images: previewImages,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: socialDescription,
    images: [previewImages[0]],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={jersey.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
