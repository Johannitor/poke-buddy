import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FocusEvent, PointerEvent, ReactElement, ReactNode } from "react";

/** Props to spread onto the element that shows the tooltip. */
export interface TriggerProps {
  ref: (el: HTMLElement | null) => void;
  onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
  onBlur: () => void;
  onClick?: () => void;
  "aria-expanded"?: boolean;
  "aria-describedby"?: string;
  title?: string;
}

const supportsPopover = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;
const GAP = 6; // between trigger and tooltip
const EDGE = 8; // minimum distance from the viewport edge
const HIDE_DELAY = 120; // time to move the pointer from the trigger onto the tooltip

// Only one tooltip at a time. `popover="hint"` does that natively, but browsers
// without it treat the popover as `manual`, which doesn't.
let closeOpen: (() => void) | null = null;

/**
 * A tooltip that shows at once on hover or keyboard focus and stays while the
 * pointer is over it. With `activate`, tapping or pressing the trigger shows it
 * too, so it works on touch; use that only on triggers that do nothing else.
 * `children` renders the trigger from the props it's given.
 */
export function Tooltip({
  content,
  activate = true,
  children,
}: {
  content: ReactNode;
  activate?: boolean;
  children: (trigger: TriggerProps) => ReactElement;
}) {
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);

  // Stable across renders: they only touch refs, and `closeOpen` compares them by identity.
  const { close, hideSoon, show } = useMemo(() => {
    const isOpen = () => !!tip.current?.matches(":popover-open");
    const close = () => {
      clearTimeout(hideTimer.current);
      if (isOpen()) tip.current!.hidePopover();
    };
    const hideSoon = (delay = HIDE_DELAY) => {
      clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(close, delay);
    };
    const show = () => {
      clearTimeout(hideTimer.current);
      const el = tip.current;
      const trigger = anchor.current;
      if (!el || !trigger || isOpen()) return;
      if (closeOpen !== close) closeOpen?.();
      closeOpen = close;
      el.showPopover();

      // Above the trigger, centred; below it when there's no room; kept inside the viewport.
      const t = trigger.getBoundingClientRect();
      const { width, height } = el.getBoundingClientRect();
      const top = t.top - GAP - height >= EDGE ? t.top - GAP - height : t.bottom + GAP;
      const left = Math.min(Math.max(t.left + t.width / 2 - width / 2, EDGE), innerWidth - width - EDGE);
      el.style.top = `${top}px`;
      el.style.left = `${left}px`;
    };
    return { close, hideSoon, show };
  }, []);

  // The popover is the source of truth: it can also close on Escape or light dismiss.
  useEffect(() => {
    const el = tip.current;
    if (!el) return;
    const onToggle = (e: Event) => setOpen((e as ToggleEvent).newState === "open");
    el.addEventListener("toggle", onToggle);
    return () => {
      el.removeEventListener("toggle", onToggle);
      clearTimeout(hideTimer.current);
      if (closeOpen === close) closeOpen = null;
    };
  }, []);

  // While open: Escape, a press elsewhere or scrolling closes it (the `manual`
  // fallback has no light dismiss, and a fixed tooltip would drift on scroll).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onPress = (e: Event) => {
      const target = e.target as Node;
      if (!tip.current?.contains(target) && !anchor.current?.contains(target)) close();
    };
    const onScroll = () => close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
      removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [open]);

  if (!supportsPopover) {
    // Old browsers: fall back to the native tooltip for plain-text content.
    const props = { ref: () => {}, onPointerEnter: () => {}, onPointerLeave: () => {}, onFocus: () => {}, onBlur: () => {} };
    return children({ ...props, title: typeof content === "string" ? content : undefined });
  }

  const trigger: TriggerProps = {
    ref: (el) => {
      anchor.current = el;
    },
    // Touch shows it on tap (via click) instead, so a scroll swipe doesn't flash it.
    onPointerEnter: (e) => e.pointerType === "mouse" && show(),
    onPointerLeave: () => hideSoon(),
    onFocus: (e) => e.currentTarget.matches(":focus-visible") && show(),
    onBlur: () => hideSoon(0),
    // A trigger that opens the tooltip announces whether it's open; any other only describes.
    ...(activate ? { onClick: show, "aria-expanded": open } : { "aria-describedby": id }),
  };

  return (
    <>
      {children(trigger)}
      <span
        ref={tip}
        id={id}
        role="tooltip"
        {...({ popover: "hint" } as object)}
        onPointerEnter={() => clearTimeout(hideTimer.current)}
        onPointerLeave={() => hideSoon()}
        className="fixed m-0 max-w-64 rounded-md border border-line bg-panel-2 px-2.5 py-1.5 text-left text-xs font-normal normal-case leading-snug tracking-normal text-text shadow-[0_6px_20px_rgba(0,0,0,0.5)] [inset:auto]"
      >
        {content}
      </span>
    </>
  );
}

/** Classes that mark text as having a tooltip. */
export const HAS_TOOLTIP = "cursor-help underline decoration-dotted decoration-from-font underline-offset-2";
