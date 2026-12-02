import { getJSON } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useLang, useT } from "../lib/i18n";
import type { Ability } from "../lib/pokeapi-types";
import { flavorTextForVg, genNumber, localName, shortEffect } from "../lib/pokemon";
import type { AbilityRef } from "../lib/pokemon";
import type { Version } from "../lib/types";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";

const loadAbilities = (refs: AbilityRef[]) => Promise.all(refs.map((r) => getJSON<Ability>(`/ability/${r.slug}/`)));

/** A Pokémon's abilities in the selected game, with their in-game descriptions. */
export function Abilities({ abilities, version }: { abilities: AbilityRef[]; version: Version }) {
  const lang = useLang();
  const t = useT();
  const state = useAsync(() => loadAbilities(abilities), [abilities]);

  return (
    <div className="mt-4 border-t border-line pt-3">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">{t.abilities}</h2>
      {state.status === "error" ? (
        <p className="text-[13px] text-accent">{t.abilitiesFailed}</p>
      ) : (
        <ul className="space-y-2">
          {abilities.map((ref, i) => {
            const a = state.status === "done" ? state.data[i] : null;
            // An ability from a later gen can't show up here (PokéAPI doesn't always backdate slots).
            if (a && genNumber(a.generation) > version.gen) return null;
            const effect = a && shortEffect(a, null, lang);
            const flavor = a && flavorTextForVg(a, version.vg, lang);
            return (
              <li key={ref.slug} className="text-[13px]">
                <div className="flex items-center gap-2 font-semibold">
                  {localName(a?.names, ref.slug, lang)}
                  {ref.hidden && (
                    <span className="rounded-full border border-line px-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                      {t.hidden}
                    </span>
                  )}
                </div>
                <p className="text-muted">
                  {effect?.text ? (
                    <Tooltip content={<span lang={effect.lang}>{effect.text}</span>}>
                      {(trigger) => (
                        <button type="button" {...trigger} className={`text-left ${HAS_TOOLTIP}`}>
                          {flavor}
                        </button>
                      )}
                    </Tooltip>
                  ) : (
                    (flavor ?? "…")
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
