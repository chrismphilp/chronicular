import { useEffect, useRef, useState, type PointerEvent } from "react";
import { measureTargets, targetAt, type DropArea, type Point } from "./targets";

const dragThresholdPx = 5;

type Gesture = {
  pointer: number;
  start: Point;
  area: DropArea;
  dragging: boolean;
  target: number | null;
  frame: number;
};

export function useDrag(gaps: number, missedGaps: readonly number[], onPlace: (gap: number) => void) {
  const rail = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  const [highlight, setHighlight] = useState<number | null>(null);

  function availableTarget(point: Point, area: DropArea) {
    // Ignore a drop on the cross without snapping to a neighbouring plus.
    const index = targetAt(point, area);

    if (index === null || missedGaps.includes(index)) {
      return null;
    }

    return index;
  }

  function cancel() {
    if (!gesture.current) {
      return;
    }

    cancelAnimationFrame(gesture.current.frame);
    gesture.current = null;
    setDragging(false);
    setHighlight(null);
  }

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        cancel();
      }
    }

    window.addEventListener("keydown", escape);
    window.addEventListener("resize", cancel);
    window.addEventListener("blur", cancel);

    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", cancel);
      window.removeEventListener("blur", cancel);

      if (gesture.current) {
        cancelAnimationFrame(gesture.current.frame);
      }
    };
  }, []);

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!rail.current || !event.isPrimary || event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      area: measureTargets(rail.current.getBoundingClientRect(), gaps),
      dragging: false,
      target: null,
      frame: 0,
    };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;

    if (!drag || drag.pointer !== event.pointerId) {
      return;
    }

    const x = event.clientX;
    const y = event.clientY;

    if (!drag.dragging && Math.hypot(x - drag.start.x, y - drag.start.y) < dragThresholdPx) {
      return;
    }

    cancelAnimationFrame(drag.frame);
    drag.frame = requestAnimationFrame(() => {
      if (!preview.current) {
        return;
      }

      // Keep pointer coordinates off the React render path and read no layout here.
      preview.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      if (!drag.dragging) {
        drag.dragging = true;
        setDragging(true);
      }

      const target = availableTarget({ x, y }, drag.area);

      if (target === drag.target) {
        return;
      }

      drag.target = target;
      setHighlight(target);
    });
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;

    if (!drag || drag.pointer !== event.pointerId) {
      return;
    }

    const gap = availableTarget({ x: event.clientX, y: event.clientY }, drag.area);

    cancel();

    if (gap !== null) {
      onPlace(gap);
    }
  }

  function focusTimeline() {
    rail.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus();
  }

  return {
    rail,
    preview,
    dragging,
    highlight,
    handlers: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: end,
      onLostPointerCapture: cancel,
      onPointerCancel: cancel,
      onClick: (event: React.MouseEvent) => {
        if (event.detail === 0) {
          focusTimeline();
        }
      },
    },
  };
}

export type DragControls = ReturnType<typeof useDrag>;
