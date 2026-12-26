import { useEffect, useState } from "react";

function decodeDecoration(src: string, crossOrigin?: string) {
  const image = new Image();
  if (crossOrigin) image.crossOrigin = crossOrigin;
  image.src = src;
  return image.decode();
}

function prepareResults() {
  const images = document.querySelectorAll<HTMLImageElement>("main img");
  // WebKit can resolve fonts.ready before it discovers the newly mounted text.
  const style = getComputedStyle(document.body);
  return Promise.allSettled([
    ...Array.from(images, (image) => image.decode()),
    // Match the request modes of the CSS mask and background.
    decodeDecoration("/art/arrow.svg", "anonymous"),
    decodeDecoration("/art/ripple.svg"),
    document.fonts.load(`400 1em ${style.getPropertyValue("--pixel")}`),
    document.fonts.load(`500 1em ${style.getPropertyValue("--mono")}`),
  ]);
}

export function useRevealResults(loading: boolean) {
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-restoring")) return;

    // A stalled asset must not keep the result hidden indefinitely.
    const fallback = window.setTimeout(() => setPrepared(true), 1200);
    prepareResults().then(() => {
      window.clearTimeout(fallback);
      setPrepared(true);
    });
    return () => window.clearTimeout(fallback);
  }, []);

  useEffect(() => {
    if (!prepared || !document.documentElement.hasAttribute("data-restoring")) return;
    function reveal() {
      delete document.documentElement.dataset.restoring;
    }

    // Skip the loading message for quick responses. Slow scores can catch up
    // after the player's own result and timeline are visible.
    if (!loading) return reveal();
    const grace = window.setTimeout(reveal, 300);
    return () => window.clearTimeout(grace);
  }, [prepared, loading]);
}
