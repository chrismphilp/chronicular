"use client";

import { useLayoutEffect, useState } from "react";
import { frameStyle, type FrameStyle } from "./frameStyle";
import { Placement } from "./sprites";
import styles from "./PlacementFrames.module.css";

type Props = { src: string; placement: Placement };

export function PlacementFrames({ src, placement }: Props) {
  // A quick next guess can clear the glow before the gesture finishes.
  const [playback, setPlayback] = useState(placement);
  const [style, setStyle] = useState<FrameStyle>();

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const strip = new Image();

    function showFrames() {
      setStyle(frameStyle(strip));
    }

    // The results screen remounts the timeline. Show cached poses before
    // paint, keeping the standing sprite as the fallback for missing art.
    strip.src = src;

    if (strip.complete) {
      return showFrames();
    }

    strip.onload = showFrames;

    return () => {
      strip.onload = null;
    };
  }, [src]);

  if (!style) {
    return null;
  }

  return (
    <span aria-hidden="true" className={styles.frame} style={style} data-placement={playback}>
      <span style={{ backgroundImage: `url("${src}")` }} onAnimationEnd={() => setPlayback(Placement.Hold)} />
    </span>
  );
}
