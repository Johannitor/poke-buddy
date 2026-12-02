import { useEffect, useRef } from "react";
import { getJSON } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useLang, useT } from "../lib/i18n";
import { targetName } from "../lib/names";
import type { Move } from "../lib/pokeapi-types";
import { flavorTextForVg, moveForVg, shortEffect } from "../lib/pokemon";
import { CategoryBadge, TypeBadge } from "./Badges";

/** In-game description and effect text: the only part of a move that needs a request. */
function MoveTexts({ slug, vg, effectChance }: { slug: string; vg: string; effectChance: number | null }) {
  const lang = useLang();
  const t = useT();
  const state = useAsync(() => getJSON<Move>(`/move/${slug}/`), [slug]);
  if (state.status === "loading") return <p className="text-[13px] text-muted">{t.loadingDescription}</p>;
  if (state.status === "error") return <p className="text-[13px] text-muted">{t.descriptionFailed(state.error.message)}</p>;

  const flavor = flavorTextForVg(state.data, vg, lang);
  const effect = shortEffect(state.data, effectChance, lang);
  return (
    <>
      {flavor && <p className="mb-2.5 italic">{flavor}</p>}
      {effect.text && (
        <p className="text-[13px]">
          <span className="text-muted">{t.effect}</span> <span lang={effect.lang}>{effect.text}</span>
        </p>
      )}
    </>
  );
}

function MoveDetails({ slug, vg }: { slug: string; vg: string }) {
  const lang = useLang();
  const t = useT();
  const d = moveForVg(slug, vg);
  const facts: [string, string | number][] = [
    [t.facts.power, d.powerLabel[lang]],
    [t.facts.accuracy, d.accuracy ? `${d.accuracy}%` : "—"],
    [t.facts.pp, d.pp ?? "—"],
    [t.facts.priority, d.priority > 0 ? `+${d.priority}` : d.priority],
    [t.facts.target, d.target ? targetName(d.target, lang) : "—"],
  ];
  if (d.effectChance) facts.push([t.facts.effectChance, `${d.effectChance}%`]);

  return (
    <>
      <h3 className="mb-2 pr-8 text-xl font-bold">{d.names[lang]}</h3>
      <div className="flex flex-wrap items-center gap-2.5">
        <TypeBadge type={d.type} />
        <CategoryBadge category={d.category} />
      </div>
      <dl className="my-4 grid grid-cols-3 gap-2">
        {facts.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-panel-2 px-2.5 py-2">
            <dt className="text-[11px] uppercase tracking-wide text-muted">{k}</dt>
            <dd className="mt-0.5 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {d.powerNote && (
        <p className="mb-3 rounded-r-md border-l-[3px] border-gold bg-panel-2 px-2.5 py-2 text-[13px]">
          <span className="text-muted">{t.damage}</span> {d.powerNote[lang]}
        </p>
      )}
      <MoveTexts slug={slug} vg={vg} effectChance={d.effectChance} />
    </>
  );
}

/** Native modal <dialog>: Esc, the × button and clicking the backdrop all close it. */
export function MoveDialog({ slug, vg, onClose }: { slug: string | null; vg: string; onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (slug && dlg && !dlg.open) dlg.showModal();
    if (!slug && dlg?.open) dlg.close();
  }, [slug]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Clicks on the backdrop land on the <dialog> itself.
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-xl border border-line bg-panel p-0 text-text shadow-[0_20px_60px_rgba(0,0,0,0.6)] outline-none"
    >
      <div className="relative px-5 pb-5 pt-[18px]">
        <button
          onClick={() => ref.current?.close()}
          aria-label={t.close}
          className="absolute right-4 top-3 cursor-pointer px-1 text-2xl leading-none text-muted outline-none hover:text-text focus-visible:text-text"
        >
          ×
        </button>
        {slug && <MoveDetails slug={slug} vg={vg} />}
      </div>
    </dialog>
  );
}
