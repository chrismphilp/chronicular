import { useEffect, useState } from "react";
import { prepareReveal } from "@/ui/prepareReveal";

function decodeDecoration(src: string, crossOrigin?: string) {
  const image = new Image();
  if (crossOrigin) image.crossOrigin = crossOrigin;
  image.src = src;
  return image.decode();
}

export function useRevealResults(loading: boolean) {
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-restoring")) return;

    return prepareReveal({
      images: document.querySelectorAll("main img"),
      // Match the request modes of the CSS mask and background.
      decorations: [decodeDecoration("/art/arrow.svg", "anonymous"), decodeDecoration("/art/ripple.svg")],
      onReady: () => setPrepared(true),
      // A stalled asset must not leave a returning player on an empty screen.
      timeoutMs: 1200,
    });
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
