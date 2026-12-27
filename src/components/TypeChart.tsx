import { useEffect, useId, useState } from "react";
import { getJSON } from "../lib/api";
import { attackTypes } from "../lib/constants";
import type { Gen } from "../lib/constants";
import { DRAG_HANDLE, useDraggable } from "../lib/draggable";
import { useAsync } from "../lib/hooks";
import { useLang, useT } from "../lib/i18n";
import { typeName } from "../lib/names";
import type { PokemonType } from "../lib/pokeapi-types";
import { damageTaken } from "../lib/pokemon";
import { TypeBadge, TypeIcon } from "./Badges";
import { PixelTitle } from "./ui";

const CELLS: Record<number, { label: string; cls: string }> = {
  0: { label: "0", cls: "bg-black text-[#aab0be]" },
  0.5: { label: "½", cls: "bg-[#f07067]/25 text-[#ffb4ae]" },
  1: { label: "", cls: "" },
  2: { label: "2", cls: "bg-[#6fcf7a]/30 text-[#b9f0be]" },
};

/** Every attacking type (rows) against every defending type (columns). */
function Chart({ gen }: { gen: Gen }) {
  const lang = useLang();
  const t = useT();
  const types = attackTypes(gen);
  const state = useAsync(() => Promise.all(types.map((type) => getJSON<PokemonType>(`/type/${type}/`))), [gen]);
  const [hover, setHover] = useState<{ attack: string; defend: string } | null>(null);

  if (state.status === "loading") return <p className="p-3 text-muted">{t.loading}</p>;
  if (state.status === "error") return <p className="p-3 text-muted">{t.typesFailed}</p>;

  const taken = state.data.map((type) => damageTaken([type], gen)); // by defending type
  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-label={t.typeChart}
        className="min-h-0 overflow-auto overscroll-contain"
        onPointerLeave={() => setHover(null)}
      >
        <table className="border-separate border-spacing-px text-center text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-20 bg-panel px-1 text-left text-[10px] font-normal leading-tight text-muted">
                {t.attackerDefender[0]} ↓<br />
                {t.attackerDefender[1]} →
              </th>
              {types.map((type) => (
                <th
                  key={type}
                  scope="col"
                  title={typeName(type, lang)}
                  className={`sticky top-0 z-10 bg-panel pb-1 ${hover && hover.defend !== type ? "opacity-50" : ""}`}
                >
                  <TypeIcon type={type} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {types.map((attack) => (
              <tr key={attack}>
                <th scope="row" className="sticky left-0 z-10 min-w-[78px] bg-panel py-px pl-px pr-1.5 font-normal">
                  <span className={hover && hover.attack !== attack ? "opacity-50" : ""}>
                    <TypeBadge type={attack} compact />
                  </span>
                </th>
                {types.map((defend, i) => {
                  const cell = CELLS[taken[i][attack]];
                  const lit = hover?.attack === attack || hover?.defend === defend;
                  return (
                    <td
                      key={defend}
                      // Hover for a mouse, tap for touch.
                      onPointerEnter={() => setHover({ attack, defend })}
                      onClick={() => setHover({ attack, defend })}
                      className={`h-[22px] min-w-[22px] font-bold ${cell.cls || (lit ? "bg-line" : "bg-panel-2")} ${lit ? "brightness-125" : ""}`}
                    >
                      {cell.label}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="min-h-5 flex-none pt-2 text-xs text-muted">
        {hover
          ? t.typeEffect(
              typeName(hover.attack, lang),
              typeName(hover.defend, lang),
              CELLS[taken[types.indexOf(hover.defend)][hover.attack]].label || "1",
            )
          : t.typeChartHint}
      </p>
    </>
  );
}

/**
 * A floating button that opens the type chart of the current gen in a floating
 * panel. Both can be dragged anywhere, and the page stays usable underneath.
 */
export function TypeChartWidget({ gen }: { gen: Gen }) {
  const t = useT();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [moved, setMoved] = useState("");
  const button = useDraggable<HTMLButtonElement>("poke-buddy:type-chart-button", "bottom-right");
  const panel = useDraggable<HTMLDialogElement>("poke-buddy:type-chart-panel", "top-right");

  // Non-modal: show() rather than showModal() keeps the page interactive.
  useEffect(() => {
    const dlg = panel.ref.current;
    if (open && !dlg?.open) dlg?.show();
    if (!open && dlg?.open) dlg.close();
  }, [open]);

  useEffect(() => {
    if (!moved) return;
    const timer = setTimeout(() => setMoved(""), 1000);
    return () => clearTimeout(timer);
  }, [moved]);

  return (
    <>
      <button
        ref={button.ref}
        type="button"
        {...button.handle}
        onClick={(e) => !button.endsDrag(e) && setOpen(!open)}
        aria-expanded={open}
        aria-label={t.typeChart}
        aria-description={t.dragHint}
        title={`${t.typeChart} · ${t.dragHint}`}
        className={`fixed z-30 grid size-13 place-items-center chatbox-sm hover:bg-line ${DRAG_HANDLE}`}
      >
        <span className="grid grid-cols-2 gap-0.5">
          {["fire", "water", "electric", "grass"].map((type) => (
            <TypeIcon key={type} type={type} decorative small />
          ))}
        </span>
      </button>

      <dialog
        ref={panel.ref}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        className="fixed bottom-auto right-auto z-40 m-0 max-w-[calc(100vw-16px)] bg-transparent p-1.5 text-text"
      >
        <div className="flex max-h-[min(620px,calc(100dvh-28px))] flex-col chatbox p-3">
          <div {...panel.handle} className={`-mx-3 -mt-3 flex flex-none items-center gap-2 px-3 pb-2 pt-3 ${DRAG_HANDLE}`}>
            <button
              type="button"
              data-drag-grip
              aria-label={t.moveHandle}
              title={t.moveHandle}
              className="cursor-[inherit] px-1 text-lg leading-none text-muted hover:text-text"
            >
              ⠿
            </button>
            <PixelTitle id={titleId} className="flex-1">
              {t.typeChart}
            </PixelTitle>
            <button
              type="button"
              onClick={() => {
                panel.nextCorner();
                setMoved(t.movedToCorner);
              }}
              aria-label={t.nextCorner}
              title={t.nextCorner}
              className="grid size-7 cursor-pointer place-items-center text-base leading-none text-muted hover:text-text"
            >
              ⤢
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="grid size-7 cursor-pointer place-items-center text-2xl leading-none text-muted hover:text-text"
            >
              ×
            </button>
          </div>
          {open && <Chart gen={gen} />}
        </div>
      </dialog>
      <div className="sr-only" aria-live="polite">
        {moved}
      </div>
    </>
  );
}
