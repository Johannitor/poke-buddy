import { toEntry, useGameList } from "./game-list";
import type { SpeciesEntry } from "./types";

const MAX_ENTRIES = 10;

export interface History {
  list: SpeciesEntry[];
  add: (entry: SpeciesEntry) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

/** The last Pokémon looked up in a game, most recent first. */
export function useHistory(vg: string): History {
  const [list, update] = useGameList("history", vg);
  return {
    list,
    add: (entry) => {
      if (list[0]?.slug === entry.slug) return;
      update([toEntry(entry), ...list.filter((e) => e.slug !== entry.slug)].slice(0, MAX_ENTRIES));
    },
    remove: (slug) => update(list.filter((e) => e.slug !== slug)),
    clear: () => update([]),
  };
}
