import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  anchoredScrollTop,
  gridLayout,
  nextPortrait,
  RowBuffer,
  visibleRows,
  type GridLayout,
} from "./gridLayout";

const initialView = { columns: 1, pitch: 1, start: 0, end: 0, extent: 0 };

function focusPortrait(root: HTMLOListElement, index: number) {
  const button = root.querySelector<HTMLButtonElement>(`[data-index="${index}"]`);

  button?.focus({ preventScroll: true });

  return Boolean(button);
}

export function useCollectionGrid(count: number, unlocked: number, preparing: boolean) {
  const list = useRef<HTMLOListElement>(null);
  const [view, setView] = useState(initialView);
  const pendingFocus = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const root = list.current;

    if (!root) {
      return;
    }

    let layout: GridLayout | undefined;
    let buffer = RowBuffer.Nearby;

    if (preparing) {
      buffer = RowBuffer.Visible;
    }

    function update() {
      if (!root || !layout) {
        return;
      }

      const next = visibleRows(root, count, layout, buffer);

      setView((last) => {
        const sameRows = last.start === next.start && last.end === next.end;
        const sameSize =
          last.columns === next.columns && last.pitch === next.pitch && last.extent === next.extent;

        if (sameRows && sameSize) {
          return last;
        }

        return next;
      });
    }

    function measure() {
      if (!root?.clientHeight) {
        return;
      }

      const next = gridLayout(root.clientWidth, root.clientHeight);

      if (layout && (layout.columns !== next.columns || layout.pitch !== next.pitch)) {
        root.scrollTop = anchoredScrollTop(root.scrollTop, layout, next);
      }

      layout = next;
      update();
    }

    // Measure before the first paint, then respond to rotation and keyboard changes.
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
    const index = pendingFocus.current;

    if (root && index !== undefined && focusPortrait(root, index)) {
      pendingFocus.current = undefined;
    }
  }, [view]);

  function navigate(event: KeyboardEvent<HTMLOListElement>) {
    const root = event.currentTarget;
    const target = event.target as HTMLElement;

    if (target === root || !unlocked || event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }

    const { columns, pitch } = view;
    const next = nextPortrait(event.key, Number(target.dataset.index), columns, unlocked);

    if (next === undefined) {
      return;
    }

    event.preventDefault();

    const top = Math.floor(next / columns) * pitch;

    if (top < root.scrollTop) {
      root.scrollTop = top;
    }

    if (top + pitch > root.scrollTop + root.clientHeight) {
      root.scrollTop = top + pitch - root.clientHeight;
    }

    if (!focusPortrait(root, next)) {
      // Mount distant rows in this keystroke. Waiting for scroll lets WebKit
      // scroll the previously focused button back into view.
      pendingFocus.current = next;
      setView(visibleRows(root, count, view));
    }
  }

  return { list, view, navigate };
}
