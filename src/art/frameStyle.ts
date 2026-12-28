import type { CSSProperties } from "react";

export type FrameStyle = CSSProperties & { "--frames": number };

enum Grid {
  Headroom = 2,
}

export function frameStyle(strip: HTMLImageElement): FrameStyle | undefined {
  const size = strip.naturalHeight;
  const frames = strip.naturalWidth / size;
  // Odd-width sprites get one extra row so the square is centred on a whole pixel.
  const standingHeight = size - Grid.Headroom - (size % 2);

  if (!Number.isInteger(frames) || frames < 2 || standingHeight <= 0) {
    return;
  }

  return {
    "--frames": frames,
    height: `${(size * 100) / standingHeight}%`,
  };
}
