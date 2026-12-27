import type { Localized } from "./lang";

export type Gen = 3 | 4 | 5 | 6;

export interface Game {
  vg: string;
  label: Localized;
  rank: number; // PokéAPI version-group id; chronological, see vgRank
  sprite: [string, string]; // keys into pokemon.sprites.versions
}

export interface GenInfo {
  roman: string;
  maxId: number;
  spriteSet: string; // one sprite set that covers every Pokémon of the gen
  games: Game[]; // the first is the default (the most complete one)
}

export const GENS: Record<Gen, GenInfo> = {
  3: {
    roman: "III",
    maxId: 386,
    spriteSet: "generation-iii/emerald",
    games: [
      { vg: "emerald", label: { en: "Emerald", de: "Smaragd" }, rank: 6, sprite: ["generation-iii", "emerald"] },
      { vg: "firered-leafgreen", label: { en: "FireRed / LeafGreen", de: "Feuerrot / Blattgrün" }, rank: 7, sprite: ["generation-iii", "firered-leafgreen"] },
      { vg: "ruby-sapphire", label: { en: "Ruby / Sapphire", de: "Rubin / Saphir" }, rank: 5, sprite: ["generation-iii", "ruby-sapphire"] },
    ],
  },
  4: {
    roman: "IV",
    maxId: 493,
    spriteSet: "generation-iv/platinum",
    games: [
      { vg: "platinum", label: { en: "Platinum", de: "Platin" }, rank: 9, sprite: ["generation-iv", "platinum"] },
      { vg: "heartgold-soulsilver", label: { en: "HeartGold / SoulSilver", de: "HeartGold / SoulSilver" }, rank: 10, sprite: ["generation-iv", "heartgold-soulsilver"] },
      { vg: "diamond-pearl", label: { en: "Diamond / Pearl", de: "Diamant / Perl" }, rank: 8, sprite: ["generation-iv", "diamond-pearl"] },
    ],
  },
  5: {
    roman: "V",
    maxId: 649,
    spriteSet: "generation-v/black-white",
    games: [
      { vg: "black-2-white-2", label: { en: "Black 2 / White 2", de: "Schwarz 2 / Weiß 2" }, rank: 14, sprite: ["generation-v", "black-white"] },
      { vg: "black-white", label: { en: "Black / White", de: "Schwarz / Weiß" }, rank: 11, sprite: ["generation-v", "black-white"] },
    ],
  },
  6: {
    roman: "VI",
    maxId: 721,
    spriteSet: "generation-vi/x-y",
    games: [
      { vg: "omega-ruby-alpha-sapphire", label: { en: "Omega Ruby / Alpha Sapphire", de: "Omega Rubin / Alpha Saphir" }, rank: 16, sprite: ["generation-vi", "omega-ruby-alpha-sapphire"] },
      { vg: "x-y", label: { en: "X / Y", de: "X / Y" }, rank: 15, sprite: ["generation-vi", "x-y"] },
    ],
  },
};

export const DEFAULT_GEN: Gen = 5;

export const GEN_LIST = Object.keys(GENS).map(Number) as Gen[];
export const isGen = (n: number): n is Gen => n in GENS;

export const defaultGame = (gen: Gen) => GENS[gen].games[0];

/** Rank (version-group id) of every supported game, by version-group name. */
export const VG_RANK: Record<string, number> = Object.fromEntries(
  GEN_LIST.flatMap((g) => GENS[g].games.map((game) => [game.vg, game.rank])),
);

/** Generation a supported version group belongs to. */
export const genOfVg = (vg: string): Gen =>
  GEN_LIST.find((g) => GENS[g].games.some((x) => x.vg === vg)) ?? DEFAULT_GEN;

export const MOVE_TABS = ["level-up", "machine", "egg", "tutor"] as const;

export type LearnMethod = (typeof MOVE_TABS)[number];

// Attacking types of Gen 2–5; Fairy arrived in Gen 6.
const BASE_TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground",
  "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel",
];
export const attackTypes = (gen: Gen) => (gen >= 6 ? [...BASE_TYPES, "fairy"] : BASE_TYPES);

// Before Gen 4 a damaging move's category came from its type, not the move.
export const SPECIAL_TYPES_GEN3 = new Set(["fire", "water", "grass", "electric", "psychic", "ice", "dragon", "dark"]);

export const TYPE_COLORS: Record<string, string> = {
  normal: "#9a9a7a", fire: "#e8762b", water: "#4f86e8", electric: "#e3b51c",
  grass: "#5fae3b", ice: "#5cbcbc", fighting: "#b7302a", poison: "#9a3f9a",
  ground: "#c9a24a", flying: "#8f7fe0", psychic: "#ec4f7d", bug: "#99ad1f",
  rock: "#ab9535", ghost: "#6a5694", dragon: "#6a39f0", dark: "#6b5547",
  steel: "#9a9ab8", fairy: "#df8fa6", unknown: "#5b7b78", shadow: "#5b7b78",
};

// Balls in the catch calculator; their names are bundled by scripts/generate-data.ts.
export const BALLS = [
  "poke-ball", "great-ball", "ultra-ball", "master-ball", "net-ball", "dive-ball", "nest-ball", "repeat-ball", "timer-ball",
  "quick-ball", "dusk-ball", "heal-ball", "luxury-ball", "premier-ball", "fast-ball", "level-ball", "lure-ball", "heavy-ball",
  "love-ball", "moon-ball", "friend-ball",
] as const;
export type BallSlug = (typeof BALLS)[number];

export const STAT_KEYS = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"];


const OHKO: Localized = {
  en: "Knocks the target out in one hit if it lands. Fails against higher-level targets.",
  de: "Besiegt das Ziel mit einem Treffer, wenn sie trifft. Versagt gegen Ziele mit höherem Level.",
};

type PowerNote = { label: Localized; note: Localized };
const note = (label: string | Localized, en: string, de: string): PowerNote => ({
  label: typeof label === "string" ? { en: label, de: label } : label,
  note: { en, de },
});
const HEAVIER_USER = ["Stronger the heavier the user is compared to the target.", "Stärker, je schwerer der Anwender im Vergleich zum Ziel ist."] as const;
const HEAVIER_TARGET = ["Stronger the heavier the target is.", "Stärker, je schwerer das Ziel ist."] as const;
const LOWER_HP = ["Stronger the lower the user's HP.", "Stärker, je weniger KP der Anwender hat."] as const;
const HIGHER_HP = ["Stronger the higher the user's HP.", "Stärker, je mehr KP der Anwender hat."] as const;
const TARGET_HP = ["Stronger the higher the target's HP.", "Stärker, je mehr KP das Ziel hat."] as const;
const LEVEL = ["Deals damage equal to the user's level.", "Richtet Schaden in Höhe des Levels des Anwenders an."] as const;
const DOUBLE = { en: "2× dmg", de: "2× Schaden" };

// Moves without a regular base power (PokéAPI reports null, or 1 for Hidden Power).
export const POWER_NOTES: Record<string, PowerNote> = {
  "dragon-rage": note({ en: "40 HP", de: "40 KP" }, "Always deals exactly 40 HP of damage.", "Richtet immer genau 40 KP Schaden an."),
  "sonic-boom": note({ en: "20 HP", de: "20 KP" }, "Always deals exactly 20 HP of damage.", "Richtet immer genau 20 KP Schaden an."),
  "seismic-toss": note("= Lv", ...LEVEL),
  "night-shade": note("= Lv", ...LEVEL),
  psywave: note("≈ Lv", "Deals random damage between 0.5× and 1.5× the user's level.", "Richtet zufälligen Schaden zwischen dem 0,5- und 1,5-Fachen des Levels des Anwenders an."),
  "super-fang": note({ en: "½ HP", de: "½ KP" }, "Halves the target's current HP.", "Halbiert die aktuellen KP des Ziels."),
  endeavor: note({ en: "HP diff", de: "KP-Diff." }, "Cuts the target's HP down to the user's current HP.", "Senkt die KP des Ziels auf die aktuellen KP des Anwenders."),
  "final-gambit": note({ en: "User HP", de: "Eigene KP" }, "Deals damage equal to the user's remaining HP; the user faints.", "Richtet Schaden in Höhe der restlichen KP des Anwenders an; der Anwender wird besiegt."),
  counter: note(DOUBLE, "Returns double the physical damage taken this turn.", "Gibt den in dieser Runde erlittenen physischen Schaden doppelt zurück."),
  "mirror-coat": note(DOUBLE, "Returns double the special damage taken this turn.", "Gibt den in dieser Runde erlittenen speziellen Schaden doppelt zurück."),
  "metal-burst": note({ en: "1.5× dmg", de: "1,5× Schaden" }, "Returns 1.5× the damage taken this turn.", "Gibt den in dieser Runde erlittenen Schaden 1,5-fach zurück."),
  bide: note(DOUBLE, "Waits two turns, then returns double the damage taken.", "Wartet zwei Runden und gibt dann den erlittenen Schaden doppelt zurück."),
  fissure: { label: { en: "OHKO", de: "K.O." }, note: OHKO },
  guillotine: { label: { en: "OHKO", de: "K.O." }, note: OHKO },
  "horn-drill": { label: { en: "OHKO", de: "K.O." }, note: OHKO },
  "sheer-cold": { label: { en: "OHKO", de: "K.O." }, note: OHKO },
  "gyro-ball": note("1–150", "Stronger the slower the user is compared to the target.", "Stärker, je langsamer der Anwender im Vergleich zum Ziel ist."),
  "low-kick": note("20–120", ...HEAVIER_TARGET),
  "grass-knot": note("20–120", ...HEAVIER_TARGET),
  "heavy-slam": note("40–120", ...HEAVIER_USER),
  "heat-crash": note("40–120", ...HEAVIER_USER),
  return: note("1–102", "Stronger the higher the user's friendship.", "Stärker, je höher die Freundschaft des Anwenders ist."),
  frustration: note("1–102", "Stronger the lower the user's friendship.", "Stärker, je niedriger die Freundschaft des Anwenders ist."),
  flail: note("20–200", ...LOWER_HP),
  reversal: note("20–200", ...LOWER_HP),
  eruption: note("1–150", ...HIGHER_HP),
  "water-spout": note("1–150", ...HIGHER_HP),
  "crush-grip": note("1–121", ...TARGET_HP),
  "wring-out": note("1–121", ...TARGET_HP),
  punishment: note("60–200", "Stronger the more the target's stats have been raised.", "Stärker, je mehr die Statuswerte des Ziels erhöht wurden."),
  "trump-card": note("40–200", "Stronger the fewer PP it has left.", "Stärker, je weniger AP noch übrig sind."),
  "electro-ball": note("40–150", "Stronger the faster the user is compared to the target.", "Stärker, je schneller der Anwender im Vergleich zum Ziel ist."),
  magnitude: note("10–150", "Power is rolled randomly each time it's used.", "Die Stärke wird bei jedem Einsatz zufällig bestimmt."),
  present: note("40–120", "Randomly deals 40, 80 or 120 power — or heals the target.", "Greift zufällig mit Stärke 40, 80 oder 120 an – oder heilt das Ziel."),
  "natural-gift": note("60–80", "Type and power depend on the held Berry.", "Typ und Stärke hängen von der getragenen Beere ab."),
  fling: note("10–130", "Throws the held item; power depends on the item.", "Wirft das getragene Item; die Stärke hängt vom Item ab."),
  "spit-up": note("100–300", "Stronger the more times Stockpile was used.", "Stärker, je öfter Horter eingesetzt wurde."),
  "hidden-power": note("30–70", "Type and power depend on the user's IVs.", "Typ und Stärke hängen von den DVs des Anwenders ab."),
  "beat-up": note({ en: "Varies", de: "Variiert" }, "Each healthy party member attacks; power depends on their base Attack.", "Jedes kampffähige Team-Mitglied greift an; die Stärke hängt von dessen Basis-Angriff ab."),
};
