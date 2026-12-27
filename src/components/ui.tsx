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
export function PixelTitle({ as: Tag = "h2", id, className = "", children }: { as?: "h2" | "h3" | "span"; id?: string; className?: string; children: ReactNode }) {
  return <Tag id={id} className={`pixel-title ${className}`}>{children}</Tag>;
}

/** A dropdown in a tile, with its label in front. */
export function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="tile tile-hover tile-focus flex min-w-0 items-center">
      <PixelTitle as="span" className="pl-2.5 pr-1 text-[8px]">
        {label}
      </PixelTitle>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 cursor-pointer text-ellipsis bg-transparent px-2 py-1.5 outline-none [&>option]:bg-panel-2"
      >
        {children}
      </select>
    </label>
  );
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
