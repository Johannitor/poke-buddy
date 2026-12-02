import type { ComponentProps, ReactNode } from "react";
import { PixelTitle } from "./ui";

export function Card({ title, className = "", children }: { title?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`chatbox p-4 ${className}`}>
      {title && <PixelTitle className="mb-3">{title}</PixelTitle>}
      {children}
    </section>
  );
}

/** A part of a card set off by a line above it; `className` sets the top margin and layout. */
export function CardSection({ className = "", ...props }: ComponentProps<"div">) {
  return <div {...props} className={`border-t border-line pt-3 ${className}`} />;
}

/** A slim one-row card across the top of the page (favorites, level); `className` sets the gaps. */
export function Bar({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mb-4 flex flex-wrap items-center chatbox px-4 py-3 text-[13px] ${className}`}>{children}</div>;
}

export function Message({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p className={`mt-[15vh] text-center ${error ? "text-accent" : "text-muted"}`}>{children}</p>;
}
