import type { ComponentProps, ReactNode } from "react";

/** Classes for a raised tile that lights up on hover; `pressed` sinks it in (the selected or current one). */
export const hoverTile = (pressed = false) => `tile tile-hover ${pressed ? "tile-pressed" : ""}`;

/**
 * A tile button with muted text that brightens on hover. Pass `pressed` for a
 * toggle (sets aria-pressed); leave it out for a plain action.
 */
export function TileButton({ pressed, className = "", ...props }: ComponentProps<"button"> & { pressed?: boolean }) {
  return (
    <button
      {...props}
      aria-pressed={pressed}
      className={`${hoverTile(pressed)} cursor-pointer ${className} ${pressed ? "text-text" : "text-muted hover:text-text"}`}
    />
  );
}

/** Heading or label in the pixel font; `as` picks the element (a heading by default). */
export function PixelTitle({ as: Tag = "h2", className = "", children }: { as?: "h2" | "h3" | "span"; className?: string; children: ReactNode }) {
  return <Tag className={`pixel-title ${className}`}>{children}</Tag>;
}

/** Small square "×" button that removes an entry from a list. */
export function RemoveButton({ className = "", ...props }: Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      {...props}
      className={`grid size-5 cursor-pointer place-items-center rounded-[3px] text-muted hover:bg-line hover:text-text ${className}`}
    >
      ×
    </button>
  );
}
