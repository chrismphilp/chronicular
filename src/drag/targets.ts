export type Point = {
  x: number;
  y: number;
};

export type DropArea = {
  top: number;
  bottom: number;
  left: number;
  right: number;
  centers: number[];
};

// On a short timeline keep the two ends within easy reach of the throne.
// Whole indices are gaps. The figures sit halfway between consecutive gaps.
export function position(index: number, gaps: number): number {
  const spacing = Math.min(38, 100 / gaps);
  return 50 + (index - (gaps - 1) / 2) * spacing;
}

export function measureTargets(bounds: DOMRect, gaps: number): DropArea {
  const { top, left, right, bottom, width } = bounds;
  const centers = Array.from({ length: gaps }, (_, i) => (
    left + width * position(i, gaps) / 100
  ));

  return { top, left, right, bottom, centers };
}

export function targetAt({ x, y }: Point, area: DropArea): number | null {
  if (x < area.left || x > area.right || y < area.top || y > area.bottom) {
    return null;
  }

  const { centers } = area;
  for (let index = 1; index < centers.length; index++) {
    const boundary = (centers[index - 1] + centers[index]) / 2;
    if (x < boundary) return index - 1;
  }
  return centers.length - 1;
}
