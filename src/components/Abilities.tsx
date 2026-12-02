import { getJSON } from "../lib/api";
import { useAsync } from "../lib/hooks";
import type { Ability } from "../lib/pokeapi-types";
import { english, englishName, flavorTextForVg, genNumber } from "../lib/pokemon";
import type { AbilityRef } from "../lib/pokemon";
import type { Version } from "../lib/types";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";

const loadAbilities = (refs: AbilityRef[]) => Promise.all(refs.map((r) => getJSON<Ability>(`/ability/${r.slug}/`)));

/** A Pokémon's abilities in the selected game, with their in-game descriptions. */
export function Abilities({ abilities, version }: { abilities: AbilityRef[]; version: Version }) {
  const state = useAsync(() => loadAbilities(abilities), [abilities]);

  return (
    <div className="mt-4 border-t border-line pt-3">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">Abilities</h2>
      {state.status === "error" ? (
        <p className="text-[13px] text-accent">Couldn't load abilities.</p>
      ) : (
        <ul className="space-y-2">
          {abilities.map((ref, i) => {
            const a = state.status === "done" ? state.data[i] : null;
            // An ability from a later gen can't show up here (PokéAPI doesn't always backdate slots).
            if (a && genNumber(a.generation) > version.gen) return null;
            const effect = a && english(a.effect_entries)?.short_effect;
            return (
              <li key={ref.slug} className="text-[13px]">
                <div className="flex items-center gap-2 font-semibold">
                  {a ? englishName(a.names, ref.slug) : englishName(undefined, ref.slug)}
                  {ref.hidden && (
                    <span className="rounded-full border border-line px-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-muted">
                  {effect ? (
                    <Tooltip content={effect}>
                      {(t) => (
                        <button type="button" {...t} className={`text-left ${HAS_TOOLTIP}`}>
                          {flavorTextForVg(a!, version.vg)}
                        </button>
                      )}
                    </Tooltip>
                  ) : a ? (
                    flavorTextForVg(a, version.vg)
                  ) : (
                    "…"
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
