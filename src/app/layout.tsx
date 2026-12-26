import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./global.css";

const jersey = localFont({
  src: "../../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2",
  weight: "400",
  variable: "--pixel",
});

export const metadata: Metadata = {
  title: "Chronicular — Daily History Game",
  description: "Seven historical figures, one timeline. Place them in order of birth in this daily pixel art puzzle.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jersey.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
