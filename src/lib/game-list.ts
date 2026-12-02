import { useState } from "react";
import { speciesBySlug } from "./names";
import type { SpeciesEntry } from "./types";

// Lists of Pokémon kept per game (version group), so HeartGold's don't mix with Platinum's.
const storageKey = (name: string, vg: string) => `poke-buddy:${name}:${vg}`;

/** Only `slug` is read back (older saves also hold an English `name`); names come from the bundled data. */
export const fromStored = (saved: unknown): SpeciesEntry[] =>
  Array.isArray(saved) ? saved.flatMap((e) => speciesBySlug(e?.slug) ?? []) : [];

function load(name: string, vg: string, fallback: () => SpeciesEntry[]): SpeciesEntry[] {
  try {
    const raw = localStorage.getItem(storageKey(name, vg));
    return raw === null ? fallback() : fromStored(JSON.parse(raw));
  } catch {
    return []; // storage blocked or corrupt — start empty
  }
}

function save(name: string, vg: string, list: SpeciesEntry[]) {
  try {
    localStorage.setItem(storageKey(name, vg), JSON.stringify(list.map(({ id, slug }) => ({ id, slug }))));
  } catch {
    // storage blocked or full; persisting is best-effort
  }
}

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
