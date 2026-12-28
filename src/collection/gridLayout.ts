export enum RowBuffer {
  Visible = 0,
  Nearby = 64,
}

enum RowHeight {
  Standard = 144,
  Narrow = 122,
  Short = 108,
}

const minColumns = 3;
const maxColumns = 6;
const columnWidth = 110;
const narrowWidth = 490;
const shortHeight = 210;

type Viewport = { clientHeight: number; scrollTop: number };
export type GridLayout = { columns: number; pitch: number };

export function gridLayout(width: number, height: number): GridLayout {
  const columns = Math.max(minColumns, Math.min(maxColumns, Math.floor(width / columnWidth)));
  let pitch = RowHeight.Standard;

  if (width < narrowWidth) {
    pitch = RowHeight.Narrow;
  }

  if (height < shortHeight) {
    pitch = RowHeight.Short;
  }

  return { columns, pitch };
}

// Keep the first visible portrait in the top row after a resize.
export function anchoredScrollTop(scrollTop: number, previous: GridLayout, next: GridLayout) {
  const anchor = Math.floor(scrollTop / previous.pitch) * previous.columns;

  return Math.floor(anchor / next.columns) * next.pitch;
}

export function visibleRows(
  { clientHeight, scrollTop }: Viewport,
  count: number,
  { columns, pitch }: GridLayout,
  buffer = RowBuffer.Nearby
) {
  const extent = Math.ceil(count / columns) * pitch;
  const top = Math.max(0, Math.min(scrollTop, extent - clientHeight));
  const start = Math.max(0, Math.floor((top - buffer) / pitch)) * columns;
  const end = Math.min(count, Math.ceil((top + clientHeight + buffer) / pitch) * columns);

  return { columns, pitch, start, end, extent };
}

export function nextPortrait(key: string, index: number, columns: number, unlocked: number) {
  const last = unlocked - 1;

  switch (key) {
    case "ArrowDown":
      return Math.min(last, index + columns);
    case "ArrowUp":
      return Math.max(0, index - columns);
    case "ArrowRight":
      return Math.min(last, index + 1);
    case "ArrowLeft":
      return Math.max(0, index - 1);
    case "Home":
      return 0;
    case "End":
      return last;
  }
}
