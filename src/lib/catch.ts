// Catch mechanics of Gen 3–6: ball bonuses and the chance that a throw succeeds.
// Formulas: https://www.dragonflycave.com/mechanics/gen-iii-iv-capturing (and the
// gen-v / gen-vi-vii pages). Safari, Park, Sport and Dream Balls are left out:
// they only work in their own areas, which have rules of their own.
import { VG_RANK, genOfVg } from "./constants";
import type { BallSlug, Gen } from "./constants";

// ---------- capture rates ----------

// PokéAPI only has the latest rates. These legendaries had others in every game
// before Omega Ruby / Alpha Sapphire.
const RATES_BEFORE_ORAS: Record<number, number> = {
  382: 5, 383: 5, 384: 3, // Kyogre, Groudon, Rayquaza
  483: 30, 484: 30, // Dialga, Palkia
  643: 30, 644: 30, // Reshiram, Zekrom
};

/** A species' capture rate (3–255, higher is easier) in the given game. */
export const captureRateFor = (speciesId: number, latest: number, vg: string) =>
  (VG_RANK[vg] < VG_RANK["omega-ruby-alpha-sapphire"] && RATES_BEFORE_ORAS[speciesId]) || latest;

// Capture rates cluster (3 legendaries, 45 starters, 255 early bugs…), so the
// 0–5 ease scale uses thresholds that keep those clusters apart.
// Upper bound of each level; labels are in strings.ts (catchLevels).
const CATCH_LEVELS = [3, 30, 60, 120, 190, 255];

/** 0 (legendary) … 5 (very easy). */
export const catchLevel = (rate: number) => CATCH_LEVELS.findIndex((max) => rate <= max);

// ---------- the wild Pokémon and the situation ----------

/** What the odds need to know about the wild Pokémon. */
export interface CatchTarget {
  speciesId: number;
  rate: number; // from captureRateFor
  level: number;
  types: string[];
  baseHp: number;
  baseSpeed: number;
  weight: number; // hectograms, as in PokéAPI
}

export const STATUSES = ["none", "sleep", "freeze", "paralysis", "burn", "poison", "toxic"] as const;
export type Status = (typeof STATUSES)[number];

export const TERRAINS = ["land", "water", "fishing"] as const;
export type Terrain = (typeof TERRAINS)[number]; // fishing is on the water too; only the Lure Ball tells them apart

export interface CatchConditions {
  hpPercent: number; // 0 stands for exactly 1 HP
  status: Status;
  turn: number; // 1 = the first turn
  terrain: Terrain;
  dark: boolean; // night or cave
  caughtBefore: boolean;
  ownLevel: number;
  loveMatch: boolean; // same species, opposite gender
  dexTier: number; // index into DEX_TIERS
  thickGrass: boolean;
  power: number; // index into CAPTURE_POWERS
}

export const DEFAULT_CONDITIONS: CatchConditions = {
  hpPercent: 100, status: "none", turn: 1, terrain: "land", dark: false, caughtBefore: false,
  ownLevel: 50, loveMatch: false, dexTier: 0, thickGrass: false, power: 0,
};

/** Species caught so far: drives critical captures and the thick-grass penalty (Gen 5+). */
export const DEX_TIERS = [
  { label: "0–30", critical: 0, grass: 1229 / 4096 },
  { label: "31–150", critical: 0.5, grass: 0.5 },
  { label: "151–300", critical: 1, grass: 2867 / 4096 },
  { label: "301–450", critical: 1.5, grass: 3277 / 4096 },
  { label: "451–600", critical: 2, grass: 3686 / 4096 },
  { label: "> 600", critical: 2.5, grass: 1 },
];

/** Multipliers of the Entralink's (Gen 5) and O-Power's (Gen 6) Capture Power: none, then levels 1–3. */
export const CAPTURE_POWERS: Record<5 | 6, number[]> = { 5: [1, 1.1, 1.2, 1.3], 6: [1, 1.5, 2, 2.5] };

/** Max HP of a wild Pokémon with average IVs (15) and no EVs. */
export const wildMaxHp = (base: number, level: number) =>
  base === 1 ? 1 : Math.floor(((2 * base + 15) * level) / 100) + level + 10; // 1: Shedinja

export const hpFromPercent = (maxHp: number, percent: number) => Math.max(1, Math.floor((maxHp * percent) / 100));

/** In Ruby/Sapphire, bad poison gives no bonus; everywhere else it counts as poison. */
export const toxicDiffers = (vg: string) => vg === "ruby-sapphire";

function statusBonus(status: Status, vg: string): number {
  if (status === "none" || (status === "toxic" && toxicDiffers(vg))) return 1;
  if (status === "sleep" || status === "freeze") return genOfVg(vg) >= 5 ? 2.5 : 2;
  return 1.5;
}

/**
 * The conditions as they apply in a game: a choice kept from another game that
 * this one doesn't offer falls back to its closest equivalent.
 */
export function conditionsIn(c: CatchConditions, vg: string): CatchConditions {
  return {
    ...c,
    status: c.status === "toxic" && !toxicDiffers(vg) ? "poison" : c.status,
    terrain: relevantConditions(vg).terrains.includes(c.terrain) ? c.terrain : c.terrain === "fishing" ? "water" : "land",
  };
}

// ---------- balls ----------

/** A ball either multiplies the odds, shifts the capture rate (Heavy Ball), or never fails. */
type BallEffect = { times: number } | { plus: number } | { always: true };

const times = (n: number): BallEffect => ({ times: n });
const timesIf = (condition: boolean, n: number) => times(condition ? n : 1);

// Members of families that evolve by Moon Stone, up to Gen 4 (Moon Balls are HG/SS only).
const MOON_STONE_FAMILIES = new Set([29, 30, 31, 32, 33, 34, 35, 36, 39, 40, 173, 174, 300, 301]);

const HGSS = "heartgold-soulsilver";
const isGen4Up = (gen: Gen) => gen >= 4;
const isHgss = (_: Gen, vg: string) => vg === HGSS;

interface Ball {
  slug: BallSlug;
  /** Whether the game has it; left out if all do. */
  inGame?: (gen: Gen, vg: string) => boolean;
  /** Changes the capture rate itself, which stays within 1–255 (HG/SS Apricorn Balls). */
  onRate?: boolean;
  effect: (target: CatchTarget, c: CatchConditions, gen: Gen) => BallEffect;
}

const BALL_RULES: Ball[] = [
  { slug: "poke-ball", effect: () => times(1) },
  { slug: "great-ball", effect: () => times(1.5) },
  { slug: "ultra-ball", effect: () => times(2) },
  { slug: "master-ball", effect: () => ({ always: true }) },
  { slug: "net-ball", effect: (p) => timesIf(p.types.includes("water") || p.types.includes("bug"), 3) },
  // FireRed/LeafGreen have no underwater battles, so the ball never gets its bonus there.
  { slug: "dive-ball", inGame: (_, vg) => vg !== "firered-leafgreen", effect: (_, c) => timesIf(c.terrain !== "land", 3.5) },
  {
    slug: "nest-ball",
    effect: (p, _, gen) => {
      if (gen === 6 && p.level >= 30) return times(1);
      return times(Math.max(1, ((gen >= 5 ? 41 : 40) - p.level) / 10));
    },
  },
  { slug: "repeat-ball", effect: (_, c) => timesIf(c.caughtBefore, 3) },
  {
    slug: "timer-ball",
    effect: (_, c, gen) => times(Math.min(4, 1 + (c.turn - 1) * (gen >= 5 ? 1229 / 4096 : 0.1))),
  },
  { slug: "quick-ball", inGame: isGen4Up, effect: (_, c, gen) => timesIf(c.turn === 1, gen >= 5 ? 5 : 4) },
  { slug: "dusk-ball", inGame: isGen4Up, effect: (_, c) => timesIf(c.dark, 3.5) },
  { slug: "heal-ball", inGame: isGen4Up, effect: () => times(1) },
  { slug: "luxury-ball", effect: () => times(1) },
  { slug: "premier-ball", effect: () => times(1) },
  { slug: "fast-ball", inGame: isHgss, onRate: true, effect: (p) => timesIf(p.baseSpeed >= 100, 4) },
  {
    slug: "level-ball",
    inGame: isHgss,
    onRate: true,
    effect: (p, c) => {
      if (Math.floor(c.ownLevel / 4) > p.level) return times(8);
      if (Math.floor(c.ownLevel / 2) > p.level) return times(4);
      return timesIf(c.ownLevel > p.level, 2);
    },
  },
  { slug: "lure-ball", inGame: isHgss, onRate: true, effect: (_, c) => timesIf(c.terrain === "fishing", 3) },
  {
    slug: "heavy-ball",
    inGame: isHgss,
    onRate: true,
    effect: (p) => ({ plus: p.weight >= 4096 ? 40 : p.weight >= 3072 ? 30 : p.weight >= 2048 ? 20 : -20 }),
  },
  { slug: "love-ball", inGame: isHgss, onRate: true, effect: (_, c) => timesIf(c.loveMatch, 8) },
  { slug: "moon-ball", inGame: isHgss, onRate: true, effect: (p) => timesIf(MOON_STONE_FAMILIES.has(p.speciesId), 4) },
  { slug: "friend-ball", inGame: isHgss, effect: () => times(1) },
];

// ---------- the formula ----------

// The games round as they go: Gen 3–4 down to integers, Gen 5–6 to 1/4096.
const floor = (n: number) => Math.floor(n + 1e-9); // absorbs float error such as 45 × 1.1
const round4096 = (n: number) => Math.round(n * 4096) / 4096;
const isqrt = (n: number) => Math.floor(Math.sqrt(n));

/** Gen 3–4: four shake checks, each passed with a chance of y / 65536. */
function chanceGen3(rate: number, ball: number, hp: number, maxHp: number, status: number): number {
  const x = Math.max(1, floor(floor((floor(rate * ball) * (3 * maxHp - 2 * hp)) / (3 * maxHp)) * status));
  if (x >= 255) return 1;
  const y = Math.floor(1048560 / isqrt(isqrt(Math.floor(16711680 / x))));
  return (y / 65536) ** 4;
}

/** Gen 5–6: fewer checks, a flatter curve, and critical captures that need only one. */
function chanceGen5(
  gen: 5 | 6, rate: number, ball: number, hp: number, maxHp: number, status: number, c: CatchConditions,
): number {
  const tier = DEX_TIERS[c.dexTier];
  const grass = gen === 5 && c.thickGrass ? tier.grass : 1;
  const base = round4096(round4096(round4096((3 * maxHp - 2 * hp) * grass) * rate * ball) / (3 * maxHp));
  const x = round4096(round4096(base * status) * CAPTURE_POWERS[gen][c.power]);
  if (x >= 255) return 1;
  const pass = Math.floor(65536 / (255 / x) ** (gen === 5 ? 1 / 4 : 3 / 16)) / 65536;
  const critical = Math.floor((x * tier.critical) / 6) / 256;
  return critical * pass + (1 - critical) * pass ** (gen === 5 ? 3 : 4);
}

export interface BallOdds {
  slug: BallSlug;
  effect: BallEffect;
  chance: number; // 0–1 per throw
}

/** The chance to catch the target with one throw of each ball the game has. */
export function ballOdds(target: CatchTarget, c: CatchConditions, vg: string): BallOdds[] {
  const gen = genOfVg(vg);
  const maxHp = wildMaxHp(target.baseHp, target.level);
  const hp = hpFromPercent(maxHp, c.hpPercent);
  const status = statusBonus(c.status, vg);

  return BALL_RULES.filter((b) => b.inGame?.(gen, vg) ?? true).map(({ slug, onRate, effect: effectOf }) => {
    const effect = effectOf(target, c, gen);
    if ("always" in effect) return { slug, effect, chance: 1 };
    let { rate } = target;
    let bonus = 1;
    if ("plus" in effect) rate += effect.plus;
    else if (onRate) rate *= effect.times;
    else bonus = effect.times;
    rate = Math.min(255, Math.max(1, rate));
    const chance = gen <= 4
      ? chanceGen3(rate, bonus, hp, maxHp, status)
      : chanceGen5(gen as 5 | 6, rate, bonus, hp, maxHp, status, c);
    return { slug, effect, chance };
  });
}

/** Which conditions matter in a game, so the calculator only offers those. */
export function relevantConditions(vg: string) {
  const gen = genOfVg(vg);
  const has = (slug: BallSlug) => BALL_RULES.some((b) => b.slug === slug && (b.inGame?.(gen, vg) ?? true));
  return {
    terrains: TERRAINS.filter((x) => (x === "fishing" ? has("lure-ball") : has("dive-ball"))),
    dark: has("dusk-ball"),
    ownLevel: has("level-ball"),
    loveMatch: has("love-ball"),
    thickGrass: gen === 5,
  };
}
