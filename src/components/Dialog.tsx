import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useT } from "../lib/i18n";

/**
 * Native modal <dialog>: Esc, the × button and clicking the backdrop all close it.
 * `className` sets the width. The × stays in view while the content scrolls.
 */
export function Dialog({ open, onClose, label, className = "", children }: {
  open: boolean;
  onClose: () => void;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (open && dlg && !dlg.open) dlg.showModal();
    if (!open && dlg?.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // Clicks on the backdrop land on the <dialog> itself.
      onClick={(e) => e.target === ref.current && ref.current.close()}
      // `fixed!` because chatbox sets `position: relative`, which would let the dialog scroll with the page.
      className={`fixed! m-auto chatbox overscroll-contain p-0 text-text outline-none ${className}`}
    >
      <div className="relative px-5 pb-5 pt-[18px]">
        <div className="pointer-events-none sticky top-2 z-10 -mr-1 flex h-0 justify-end">
          <button
            onClick={() => ref.current?.close()}
            aria-label={t.close}
            className="pointer-events-auto grid size-7 cursor-pointer place-items-center rounded-[3px] bg-panel text-2xl leading-none text-muted outline-none hover:text-text focus-visible:text-text"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
