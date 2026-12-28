import Image from "next/image";
import { useState } from "react";
import { frameStyle, type FrameStyle } from "./frameStyle";
import { Placement } from "./sprites";
import styles from "./PlacementFrames.module.css";

type Props = { src: string; onReady: () => void };

// Use the same image for measurement, decoding and playback. A CSS background
// can start a second request when the closed dialog first becomes visible.
export function ProfileFrames({ src, onReady }: Props) {
  const [playback, setPlayback] = useState(Placement.Play);
  const [style, setStyle] = useState<FrameStyle | null>();

  function loaded(image: HTMLImageElement) {
    setStyle(frameStyle(image) ?? null);
    onReady();
  }

  if (style === null) {
    return null;
  }

  return (
    <span aria-hidden="true" className={styles.frame} style={style} data-placement={style && playback}>
      <span onAnimationEnd={() => setPlayback(Placement.Hold)}>
        <Image
          src={src}
          alt=""
          unoptimized
          fill
          loading="eager"
          draggable={false}
          onLoad={(event) => loaded(event.currentTarget)}
          onError={(event) => loaded(event.currentTarget)}
        />
      </span>
    </span>
  );
}
