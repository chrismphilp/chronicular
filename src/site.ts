export const siteUrl = "https://chronicular.com";

const artwork = {
  type: "image/png",
  height: 630,
  alt: "Chronicular in gold pixel lettering above seven historical figures on a moonlit harbour timeline.",
};

// Some apps use only the first image and crop it for smaller previews.
export const previewImages = [
  { ...artwork, url: "/share/chronicular.png?v=2", width: 1200 },
  { ...artwork, url: "/share/chronicular-square.png?v=2", width: 630 },
];
