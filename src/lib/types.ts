import type { Gen } from "./constants";
import type { Localized } from "./lang";

/** The game the user picked; everything gen-specific is resolved against it. */
export interface Version {
  gen: Gen;
  vg: string;
}

/** A species with its name in every language (see SPECIES). */
export interface SpeciesEntry {
  id: number;
  slug: string;
  names: Localized;
}
