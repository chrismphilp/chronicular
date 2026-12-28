import Image from "next/image";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { GoldStar } from "@/art/GoldStar";
import sprites from "@/art/Sprite.module.css";
import type { Portrait } from "@/game/collection";
import { prepareReveal } from "./prepareReveal";
import styles from "./Collection.module.css";

type Props = {
  portraits: Portrait[];
  count: number;
  onSelect: (portrait: Portrait) => void;
  preparing: boolean;
  onReady: () => void;
};

const initial = { columns: 1, pitch: 1, start: 0, end: 0, extent: 0 };

enum RowBuffer {
  Visible = 0,
  Nearby = 64,
}

function visibleRows(root: HTMLOListElement, count: number, columns: number, pitch: number, buffer = RowBuffer.Nearby) {
  const extent = Math.ceil(count / columns) * pitch;
  const top = Math.max(0, Math.min(root.scrollTop, extent - root.clientHeight));
  const start = Math.max(0, Math.floor((top - buffer) / pitch)) * columns;
  const end = Math.min(count, Math.ceil((top + root.clientHeight + buffer) / pitch) * columns);
  return { columns, pitch, start, end, extent };
}

export function CollectionGrid({ portraits, count, onSelect, preparing, onReady }: Props) {
  const list = useRef<HTMLOListElement>(null);
  const [view, setView] = useState(initial);
  const pendingFocus = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    let columns = 0;
    let pitch = 0;
    let buffer = RowBuffer.Nearby;
    if (preparing) buffer = RowBuffer.Visible;

    function update() {
      if (!root || !columns) return;
      const next = visibleRows(root, count, columns, pitch, buffer);
      setView((last) => {
        if (last.start === next.start && last.end === next.end && last.columns === next.columns
          && last.pitch === next.pitch && last.extent === next.extent) return last;
        return next;
      });
    }

    function measure() {
      if (!root?.clientHeight) return;
      const width = root.clientWidth;
      const nextColumns = Math.max(3, Math.min(6, Math.floor(width / 110)));
      let nextPitch = 144;
      if (width < 490) nextPitch = 122;
      if (root.clientHeight < 210) nextPitch = 108;
      if (columns && (columns !== nextColumns || pitch !== nextPitch)) {
        const anchor = Math.floor(root.scrollTop / pitch) * columns;
        root.scrollTop = Math.floor(anchor / nextColumns) * nextPitch;
      }
      columns = nextColumns;
      pitch = nextPitch;
      update();
    }
    // Populate the first frame synchronously. Observe rotation, keyboard and layout changes thereafter.
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    root.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      root.removeEventListener("scroll", update);
    };
  }, [count, preparing]);

  useLayoutEffect(() => {
    const root = list.current;
    if (!preparing || !root || !view.end) return;

    // Only intersecting rows are mounted until the dialog opens.
    return prepareReveal({ images: root.querySelectorAll("img"), onReady });
  }, [preparing, view, portraits, onReady]);

  useLayoutEffect(() => {
    if (pendingFocus.current === undefined) return;
    const target = list.current?.querySelector<HTMLButtonElement>(`[data-index="${pendingFocus.current}"]`);
    if (target) {
      target.focus({ preventScroll: true });
      pendingFocus.current = undefined;
    }
  }, [view]);

  function navigate(event: KeyboardEvent<HTMLOListElement>) {
    const root = event.currentTarget;
    const target = event.target as HTMLElement;
    const { columns, pitch } = view;
    if (target === root || !portraits.length || event.altKey || event.metaKey || event.ctrlKey) return;
    const index = Number(target.dataset.index);
    let next = index;
    switch (event.key) {
      case "ArrowDown": next += columns; break;
      case "ArrowUp": next -= columns; break;
      case "ArrowRight": next++; break;
      case "ArrowLeft": next--; break;
      case "Home": next = 0; break;
      case "End": next = portraits.length - 1; break;
      default: return;
    }
    event.preventDefault();
    next = Math.min(portraits.length - 1, Math.max(0, next));
    const top = Math.floor(next / columns) * pitch;
    if (top < root.scrollTop) root.scrollTop = top;
    if (top + pitch > root.scrollTop + root.clientHeight) root.scrollTop = top + pitch - root.clientHeight;
    const button = root.querySelector<HTMLButtonElement>(`[data-index="${next}"]`);
    if (button) {
      button.focus({ preventScroll: true });
    } else {
      // Mount and focus distant rows in this keystroke. Waiting for a scroll
      // event lets WebKit scroll the previously focused button back into view.
      pendingFocus.current = next;
      setView(visibleRows(root, count, columns, pitch));
    }
  }

  const { columns, pitch, start, end, extent } = view;
  return (
    <ol
      ref={list}
      className={styles.grid}
      aria-label="Portraits in alphabetical order"
      tabIndex={0}
      onKeyDown={navigate}
      style={{ "--extent": `${extent}px` } as React.CSSProperties}
    >
      {Array.from({ length: Math.max(0, end - start) }, (_, offset) => {
        const index = start + offset;
        const person = portraits[index];
        const style = {
          top: Math.floor(index / columns) * pitch,
          left: `${100 * (index % columns) / columns}%`,
          width: `${100 / columns}%`,
          height: pitch,
        };
        if (!person) return (
          <li key={index} aria-hidden="true" style={style}>
            <div className={styles.locked}>
              <svg viewBox="0 0 24 32" fill="currentColor">
                <path d="M7 0h10v2h3v3h2v10h-2v3h-3v3h2v2h3v3h2v6H0v-6h2v-3h3v-2h2v-3H4v-3H2V5h2V2h3z" />
                <path fill="var(--panel)" d="M9 4h6v1h2v6h-2v1h-2v2h-3v-4h2V9h2V7h-4v2H7V5h2zm1 12h3v3h-3z" />
              </svg>
            </div>
          </li>
        );
        return (
          <li key={person.id} style={style} aria-posinset={index + 1} aria-setsize={portraits.length}>
            <button
              data-index={index}
              onClick={() => onSelect(person)}
              aria-haspopup="dialog"
              aria-describedby={person.starred && "star-label" || undefined}
            >
              <span className={styles.sprite} data-portrait={person.id}>
                <Image unoptimized fill loading="eager" draggable={false} alt="" src={person.standing} className={sprites.sprite} />
              </span>
              <span>{person.name}</span>
              {person.starred && <GoldStar />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
