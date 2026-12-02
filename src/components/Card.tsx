import type { ReactNode } from "react";

export function Card({ title, className = "", children }: { title?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`chatbox p-4 ${className}`}>
      {title && <h2 className="pixel-title mb-3">{title}</h2>}
      {children}
    </section>
  );
}

export function Message({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p className={`mt-[15vh] text-center ${error ? "text-accent" : "text-muted"}`}>{children}</p>;
}
