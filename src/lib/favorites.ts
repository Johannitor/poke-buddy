import { GENS, genOfVg } from "./constants";
import { toEntry, useGameList } from "./game-list";
import type { SpeciesEntry } from "./types";

// Before favorites were kept per game there was one list for all of them.
const LEGACY_KEY = "poke-buddy:favorites";

/** A game with no favorites saved yet starts from the old shared list, minus species it doesn't have. */
function legacyFavorites(vg: string): SpeciesEntry[] {
  try {
    const saved = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "[]");
    const { maxId } = GENS[genOfVg(vg)];
    return Array.isArray(saved) ? saved.filter((f: SpeciesEntry) => f.id <= maxId) : [];
  } catch {
    return [];
  }
}

export interface Favorites {
  list: SpeciesEntry[];
  has: (slug: string) => boolean;
  toggle: (entry: SpeciesEntry) => void;
  clear: () => void;
}

/** A game's favorited species, in the order they were added. */
export function useFavorites(vg: string): Favorites {
  const [list, update] = useGameList("favorites", vg, legacyFavorites);
  const has = (slug: string) => list.some((f) => f.slug === slug);
  return {
    list,
    has,
    toggle: (entry) => update(has(entry.slug) ? list.filter((f) => f.slug !== entry.slug) : [...list, toEntry(entry)]),
    clear: () => update([]),
  };
}
