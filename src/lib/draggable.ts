import { useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

interface Point {
  x: number;
  y: number;
}

const EDGE = 8; // distance kept from the viewport edge
const THRESHOLD = 4; // movement (px) that turns a press into a drag
const KEY_STEP = 16;
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
};

function loadPoint(key: string): Point | null {
  try {
    const p = JSON.parse(localStorage.getItem(key) ?? "null");
    return Number.isFinite(p?.x) && Number.isFinite(p?.y) ? { x: p.x, y: p.y } : null;
  } catch {
    return null; // storage blocked or corrupt
  }
}

function savePoint(key: string, p: Point) {
  try {
    localStorage.setItem(key, JSON.stringify(p));
  } catch {
    // storage blocked or full; persisting is best-effort
  }
}

/**
 * Lets a `position: fixed` element be dragged around the viewport by a handle
 * (or by itself), and moved with the arrow keys. It stays on screen when it or
 * the window changes size, and its place is kept in localStorage under `key`.
 * The position is written straight to the element, so moving never re-renders.
 */
export function useDraggable<T extends HTMLElement>(key: string, corner: "top-right" | "bottom-right") {
  const ref = useRef<T>(null);
  // Where the user put it; the shown position may be nudged to fit the window.
  const wanted = useRef<Point | null>(null);
  const drag = useRef<{ start: Point; offset: Point; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const limits = () => {
    const el = ref.current!;
    return {
      x: Math.max(EDGE, document.documentElement.clientWidth - el.offsetWidth - EDGE),
      y: Math.max(EDGE, innerHeight - el.offsetHeight - EDGE),
    };
  };

  const place = (to: Point | null) => {
    const el = ref.current;
    if (!el?.offsetWidth) return null; // hidden
    const max = limits();
    const p = to ?? { x: max.x, y: corner === "top-right" ? 80 : max.y };
    const shown = { x: Math.min(max.x, Math.max(EDGE, p.x)), y: Math.min(max.y, Math.max(EDGE, p.y)) };
    el.style.left = `${shown.x}px`;
    el.style.top = `${shown.y}px`;
    return shown;
  };

  const moveTo = (to: Point) => {
    wanted.current = place(to) ?? wanted.current;
  };
  const save = () => wanted.current && savePoint(key, wanted.current);

  useEffect(() => {
    wanted.current = loadPoint(key);
    const fit = () => place(wanted.current);
    fit();
    // Also fires when the element is first shown and when its content loads.
    const observer = new ResizeObserver(fit);
    observer.observe(ref.current!);
    addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      removeEventListener("resize", fit);
    };
  }, [key]);

  const handle = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      suppressClick.current = false;
      const control = (e.target as Element).closest("button, a, input, select");
      if (e.button !== 0 || (control && control !== e.currentTarget && !control.hasAttribute("data-drag-grip"))) return;
      const box = ref.current!.getBoundingClientRect();
      drag.current = {
        start: { x: e.clientX, y: e.clientY },
        offset: { x: e.clientX - box.left, y: e.clientY - box.top },
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.start.x, e.clientY - d.start.y) < THRESHOLD) return;
      d.moved = true;
      moveTo({ x: e.clientX - d.offset.x, y: e.clientY - d.offset.y });
    },
    onLostPointerCapture: () => {
      if (drag.current?.moved) {
        suppressClick.current = true;
        save();
      }
      drag.current = null;
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const by = ARROWS[e.key];
      if (!by || !ref.current) return;
      e.preventDefault();
      const box = ref.current.getBoundingClientRect();
      moveTo({ x: box.left + by.x, y: box.top + by.y });
      save();
    },
  };

  /** Whether this click is just the end of a drag. Keyboard clicks (detail 0) never are. */
  const endsDrag = (e: MouseEvent) => e.detail > 0 && suppressClick.current;

  /** Moves it to the next corner, clockwise: a way to reposition it without dragging. */
  const nextCorner = () => {
    const max = limits();
    const box = ref.current!.getBoundingClientRect();
    const right = box.left > (EDGE + max.x) / 2;
    const bottom = box.top > (EDGE + max.y) / 2;
    if (!right && !bottom) moveTo({ x: max.x, y: EDGE });
    else if (right && !bottom) moveTo(max);
    else if (right) moveTo({ x: EDGE, y: max.y });
    else moveTo({ x: EDGE, y: EDGE });
    save();
  };

  return { ref, handle, endsDrag, nextCorner };
}

/** Classes for the element that `handle` is spread onto. */
export const DRAG_HANDLE = "cursor-grab touch-none select-none active:cursor-grabbing";
