import { useState } from "react";
import type { SpeciesEntry } from "./types";

// Lists of Pokémon kept per game (version group), so HeartGold's don't mix with Platinum's.
const storageKey = (name: string, vg: string) => `poke-buddy:${name}:${vg}`;

function load(name: string, vg: string, fallback: () => SpeciesEntry[]): SpeciesEntry[] {
  try {
    const raw = localStorage.getItem(storageKey(name, vg));
    if (raw === null) return fallback();
    const saved = JSON.parse(raw);
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // storage blocked or corrupt — start empty
  }
}

function save(name: string, vg: string, list: SpeciesEntry[]) {
  try {
    localStorage.setItem(storageKey(name, vg), JSON.stringify(list));
  } catch {
    // storage blocked or full; persisting is best-effort
  }
}

/** Strip an entry down to what's stored (callers may pass richer objects). */
export const toEntry = ({ id, slug, name }: SpeciesEntry): SpeciesEntry => ({ id, slug, name });

/**
 * A list of species for the given game, persisted in localStorage under `name`.
 * `fallback` seeds a game that has nothing saved yet.
 */
export function useGameList(
  name: string,
  vg: string,
  fallback: (vg: string) => SpeciesEntry[] = () => [],
): [SpeciesEntry[], (next: SpeciesEntry[]) => void] {
  const [state, setState] = useState(() => ({ vg, list: load(name, vg, () => fallback(vg)) }));
  const list = state.vg === vg ? state.list : load(name, vg, () => fallback(vg));
  const update = (next: SpeciesEntry[]) => {
    save(name, vg, next);
    setState({ vg, list: next });
  };
  return [list, update];
}
