import { useEffect, useState } from "react";
import { prepareReveal } from "@/ui/prepareReveal";

const artworkTimeoutMs = 1_200;
const scoresGraceMs = 300;

function decodeDecoration(src: string, crossOrigin?: string) {
  const image = new Image();

  if (crossOrigin) {
    image.crossOrigin = crossOrigin;
  }

  image.src = src;

  return image.decode();
}

export function useRevealResults(loading: boolean) {
  const [prepared, setPrepared] = useState(false);

  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-restoring")) {
      return;
    }

    return prepareReveal({
      images: document.querySelectorAll("main img"),
      // Match the request modes of the CSS mask and background.
      decorations: [decodeDecoration("/art/arrow.svg", "anonymous"), decodeDecoration("/art/ripple.svg")],
      onReady: () => setPrepared(true),
      // A stalled asset must not leave a returning player on an empty screen.
      timeoutMs: artworkTimeoutMs,
    });
  }, []);

  useEffect(() => {
    if (!prepared || !document.documentElement.hasAttribute("data-restoring")) {
      return;
    }

    function reveal() {
      delete document.documentElement.dataset.restoring;
    }

    // Skip the loading message for quick responses. Slow scores can catch up
    // after the player's own result and timeline are visible.
    if (!loading) {
      return reveal();
    }

    const grace = window.setTimeout(reveal, scoresGraceMs);

    return () => window.clearTimeout(grace);
  }, [prepared, loading]);
}
