// Names in every language, from the data bundled by scripts/generate-data.ts.
import NAMES from "../data/names.json";
import SPECIES_DATA from "../data/species.json";
import type { Lang, Localized } from "./lang";
import type { SpeciesEntry } from "./types";

export const pretty = (slug: string) => slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** Every species of the supported gens, by national dex number. */
export const SPECIES: SpeciesEntry[] = Object.entries(SPECIES_DATA).map(([slug, { id, ...names }]) => ({ id, slug, names }));

const bySlug = new Map(SPECIES.map((s) => [s.slug, s]));
export const speciesBySlug = (slug: string) => bySlug.get(slug);

const lookup = (table: Record<string, Localized>) => (slug: string, lang: Lang) => table[slug]?.[lang] ?? pretty(slug);

export const speciesName = (slug: string, lang: Lang) => bySlug.get(slug)?.names[lang] ?? pretty(slug);
export const typeName = lookup(NAMES.types);
export const abilityName = lookup(NAMES.abilities);
export const targetName = lookup(NAMES.targets);
export const itemName = lookup(NAMES.items);
export const locationName = lookup(NAMES.locations);
