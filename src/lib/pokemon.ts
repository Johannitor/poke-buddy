import { GENS, MOVE_TABS, POWER_NOTES, SPECIAL_TYPES_GEN3, VG_RANK, attackTypes, genOfVg } from "./constants";
import type { Gen, LearnMethod } from "./constants";
import type { ChainLink, EvolutionDetail, NamedRef, Pokemon, PokemonForm, PokemonType } from "./pokeapi-types";
import type { Lang, Localized } from "./lang";
import { itemName, locationName, pretty, speciesName, typeName } from "./names";
import { STRINGS } from "./strings";
import type { Version } from "./types";
import MACHINES from "../data/machines.json";
import MOVE_DATA from "../data/moves.json";

const SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

// ---------- small helpers ----------

export const idFromUrl = (url: string) => Number(url.match(/\/(\d+)\/?$/)![1]);

export { pretty };

const inLang = (lang: Lang) => (entry: { language: NamedRef }) => entry.language.name === lang;

/** The entry of a localized list (names, genera, effects, …) in `lang`, else the English one. */
export const localized = <T extends { language: NamedRef }>(entries: T[] | undefined, lang: Lang): T | undefined =>
  entries?.find(inLang(lang)) ?? entries?.find(inLang("en"));

export const localName = (names: { language: NamedRef; name: string }[] | undefined, fallback: string, lang: Lang) =>
  localized(names, lang)?.name ?? pretty(fallback);

const ROMAN_VALUES: Record<string, number> = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9 };
export const genNumber = (ref: NamedRef) => ROMAN_VALUES[ref.name.replace("generation-", "")] ?? 99;

// Version-group ids (Game.rank) are chronological except Colosseum (12) and XD (13),
// which are Gen 3 spin-offs released alongside Gen 4/5.
const rankOfVgId = (id: number) => (id === 12 || id === 13 ? 7.5 : id);
const vgRank = (ref: NamedRef) => rankOfVgId(idFromUrl(ref.url));

export const dexNo = (id: number) => `#${String(id).padStart(3, "0")}`;

export const spriteFor = (id: number, gen: Gen) => `${SPRITES}/versions/${GENS[gen].spriteSet}/${id}.png`;

// ---------- alternate forms ----------

/** One Pokémon variety of a species (default form, Mega, Rotom appliance, …). */
export interface Variety {
  pokemon: Pokemon;
  form: PokemonForm | null; // null if it couldn't be loaded
  isDefault: boolean;
}

/** Newest supported game; forms introduced after it are never shown. */
export const LATEST_RANK = Math.max(...Object.values(VG_RANK));

export const introducedBy = (form: PokemonForm, rank: number) => vgRank(form.version_group) <= rank;

/** The varieties that exist in the given game. The default one always does. */
export function varietiesInGame(varieties: Variety[], vg: string): Variety[] {
  return varieties.filter((v) => v.isDefault || (v.form && introducedBy(v.form, VG_RANK[vg])));
}

/** Full name for headings, e.g. "Mega Charizard X" or "Heat Rotom". */
export const varietyTitle = (v: Variety, speciesName: string, lang: Lang) =>
  (!v.isDefault && localized(v.form?.names, lang)?.name) || speciesName;

/** Short name for the form switcher, e.g. "Attack Forme" or "Mega Charizard X". */
export const varietyLabel = (v: Variety, speciesName: string, lang: Lang) =>
  localized(v.form?.form_names, lang)?.name || (!v.isDefault && localized(v.form?.names, lang)?.name) || speciesName;

// ---------- generation-correct data ----------

// past_types / past_stats / past_damage_relations entries describe values held
// up to and including their `generation`.
function pastForGen<T extends { generation: NamedRef }>(entries: T[] | undefined, gen: Gen): T | undefined {
  return (entries ?? [])
    .filter((e) => genNumber(e.generation) >= gen)
    .sort((a, b) => genNumber(a.generation) - genNumber(b.generation))[0];
}

export function typesForGen(p: Pokemon, gen: Gen): string[] {
  return (pastForGen(p.past_types, gen)?.types ?? p.types).map((t) => t.type.name);
}

export interface AbilityRef {
  slug: string;
  hidden: boolean;
}

/** The abilities a Pokémon had in the given gen, by slot. Hidden abilities only exist from Gen 5 on. */
export function abilitiesForGen(p: Pokemon, gen: Gen): AbilityRef[] {
  const slots = new Map(p.abilities.map((a) => [a.slot, a as { ability: NamedRef | null; is_hidden: boolean; slot: number }]));
  const later = (p.past_abilities ?? [])
    .filter((e) => genNumber(e.generation) >= gen)
    .sort((a, b) => genNumber(b.generation) - genNumber(a.generation)); // apply oldest last
  for (const entry of later) for (const a of entry.abilities) slots.set(a.slot, a);
  return [...slots.values()]
    .filter((a) => a.ability && (gen >= 5 || !a.is_hidden))
    .sort((a, b) => a.slot - b.slot)
    .map((a) => ({ slug: a.ability!.name, hidden: a.is_hidden }));
}

export function statsForGen(p: Pokemon, gen: Gen): Record<string, number> {
  const stats = Object.fromEntries(p.stats.map((s) => [s.stat.name, s.base_stat]));
  const later = (p.past_stats ?? [])
    .filter((e) => genNumber(e.generation) >= gen)
    .sort((a, b) => genNumber(b.generation) - genNumber(a.generation)); // apply oldest last
  for (const entry of later) for (const s of entry.stats) if (s.stat.name in stats) stats[s.stat.name] = s.base_stat;
  return stats;
}

/** Fields of a move that changed between games (PokéAPI's past_values). */
type ChangingField = "type" | "power" | "accuracy" | "pp" | "effectChance";

/** A move's table data, generated by scripts/generate-data.ts into src/data/moves.json. */
export interface MoveData {
  names: Localized;
  type: string;
  category: string; // physical / special / status, as split from Gen 4 on
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  target: string;
  effectChance: number | null;
  // Values that applied *before* version group `vg`; only the fields that changed are present.
  past?: ({ vg: number } & Partial<Pick<MoveData, ChangingField>>)[];
}

const MOVES: Record<string, MoveData> = MOVE_DATA;

export interface MoveInfo {
  names: Localized;
  type: string;
  category: string;
  power: number | null;
  powerLabel: Localized;
  powerNote: Localized | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  target: string;
  effectChance: number | null;
}

const NO_POWER: Localized = { en: "—", de: "—" };
const VARIES: Localized = { en: "Varies", de: "Variiert" };

/** Stand-in for a move missing from the generated data. */
const placeholderMove = (slug: string): MoveInfo => ({
  names: { en: pretty(slug), de: pretty(slug) }, type: "unknown", category: "status", power: null, powerLabel: NO_POWER, powerNote: null,
  accuracy: null, pp: null, priority: 0, target: "", effectChance: null,
});

/** A move's name, from the bundled data. */
export const moveName = (slug: string, lang: Lang) => MOVES[slug]?.names[lang] ?? pretty(slug);

/** A move as it was in the given game. */
export function moveForVg(slug: string, vg: string): MoveInfo {
  const m = MOVES[slug];
  if (!m) return placeholderMove(slug);
  const rank = VG_RANK[vg];
  const later = (m.past ?? [])
    .filter((e) => rankOfVgId(e.vg) > rank)
    .sort((a, b) => rankOfVgId(a.vg) - rankOfVgId(b.vg));
  // The earliest change after this game holds the value this game had.
  const pick = <K extends ChangingField>(field: K): MoveData[K] =>
    (later.find((e) => e[field] !== undefined)?.[field] ?? m[field]) as MoveData[K];

  const type = pick("type");
  // Gen 3 and earlier: damaging moves are physical or special by type.
  let category = m.category;
  if (category !== "status" && genOfVg(vg) <= 3) category = SPECIAL_TYPES_GEN3.has(type) ? "special" : "physical";

  let power = pick("power");
  let powerLabel = power ? { en: String(power), de: String(power) } : NO_POWER;
  let powerNote: Localized | null = null;
  if (category !== "status" && (power === null || power <= 1)) {
    powerLabel = POWER_NOTES[slug]?.label ?? VARIES;
    powerNote = POWER_NOTES[slug]?.note ?? null;
    power = null;
  }
  return {
    names: m.names,
    type,
    category,
    power,
    powerLabel,
    powerNote,
    accuracy: pick("accuracy"),
    pp: pick("pp"),
    priority: m.priority,
    target: m.target,
    effectChance: pick("effectChance"),
  };
}

type FlavorTexts = { flavor_text_entries: { language: NamedRef; flavor_text: string; version_group: NamedRef }[] };

/**
 * In-game description (of a move, ability, …) from the selected game, else the
 * closest earlier one. PokéAPI only has German texts from X/Y on, so for older
 * games the earliest later one stands in before falling back to English.
 */
export function flavorTextForVg(m: FlavorTexts, vg: string, lang: Lang): string {
  const rank = VG_RANK[vg];
  const byRank = (a: { version_group: NamedRef }, b: { version_group: NamedRef }) => vgRank(a.version_group) - vgRank(b.version_group);
  const pickFrom = (entries: FlavorTexts["flavor_text_entries"]) =>
    entries.filter((e) => vgRank(e.version_group) <= rank).sort(byRank).at(-1) ?? entries.sort(byRank)[0];
  const best = pickFrom(m.flavor_text_entries.filter(inLang(lang))) ?? pickFrom(m.flavor_text_entries.filter(inLang("en")));
  // PokéAPI keeps the games' line-break hyphens as soft hyphens (U+00AD).
  return best?.flavor_text.replace(/\s+/g, " ").replace(/\u00AD /g, "").trim() ?? "";
}

/** The effect summary in `lang`, else English (PokéAPI has no German move effects). */
export function shortEffect(
  m: { effect_entries: { language: NamedRef; short_effect: string }[] },
  effectChance: number | null,
  lang: Lang,
): { text: string; lang: Lang } {
  const entry = localized(m.effect_entries, lang);
  const text = (entry?.short_effect ?? "")
    .replaceAll("$effect_chance", String(effectChance ?? ""));
  return { text, lang: entry?.language.name === lang ? lang : "en" };
}

// ---------- type matchups ----------

/** Damage multiplier for every attacking type of the gen against the given defending types. */
export function damageTaken(types: PokemonType[], gen: Gen): Record<string, number> {
  const mult = Object.fromEntries(attackTypes(gen).map((t) => [t, 1]));
  for (const type of types) {
    const rel = pastForGen(type.past_damage_relations, gen)?.damage_relations ?? type.damage_relations;
    for (const t of rel.double_damage_from) if (t.name in mult) mult[t.name] *= 2;
    for (const t of rel.half_damage_from) if (t.name in mult) mult[t.name] *= 0.5;
    for (const t of rel.no_damage_from) if (t.name in mult) mult[t.name] = 0;
  }
  return mult;
}

// ---------- catch rate ----------

// Capture rates cluster (3 legendaries, 45 starters, 255 early bugs…), so the
// 0–5 ease scale uses thresholds that keep those clusters apart.
// Upper bound of each level; labels are in strings.ts (catchLevels).
const CATCH_LEVELS = [3, 30, 60, 120, 190, 255];

/** 0 (legendary) … 5 (very easy). */
export const catchLevel = (rate: number) => CATCH_LEVELS.findIndex((max) => rate <= max);

/**
 * Approximate chance a plain Poké Ball catches it, no status condition (Gen 3–6).
 * The catch value is rate × (3·maxHP − 2·HP) / (3·maxHP), and a throw succeeds
 * with roughly value / 255: rate / 765 at full HP, about rate / 255 at 1 HP.
 */
export function catchChance(rate: number, hp: "full" | "one"): number {
  return Math.min(1, rate / (hp === "full" ? 765 : 255));
}

// ---------- stat calculator ----------

// Gen 3+ stat formula with IV 0, EV 0 and a hindering (×0.9) nature.
export function minStat(key: string, base: number, level: number): number {
  if (key === "hp") return base === 1 ? 1 : Math.floor((2 * base * level) / 100) + level + 10; // Shedinja
  return Math.floor((Math.floor((2 * base * level) / 100) + 5) * 0.9);
}

// ---------- evolution ----------

// Pick the evolution details that applied in the selected game: the most recent
// version group at or before it (older entries like Eevee's stones still apply).
function detailsForVg(details: EvolutionDetail[], vg: string): EvolutionDetail[] {
  const rank = VG_RANK[vg];
  const rankOf = (d: EvolutionDetail) => (d.version_group ? vgRank(d.version_group) : 0);
  const applicable = details.filter((d) => rankOf(d) <= rank);
  if (!applicable.length) return [];
  const best = Math.max(...applicable.map(rankOf));
  return applicable.filter((d) => rankOf(d) === best);
}

function describeDetail(d: EvolutionDetail, lang: Lang): string {
  const t = STRINGS[lang].evo;
  const parts: string[] = [];
  const trig = d.trigger?.name;
  if (trig === "use-item" && d.item) parts.push(t.use(itemName(d.item.name, lang)));
  else if (trig === "trade") parts.push(t.trade);
  else if (trig === "shed") parts.push(t.shed);
  else if (trig === "level-up") parts.push(d.min_level ? t.level(d.min_level) : t.levelUp);
  else if (trig) parts.push(pretty(trig));

  if (d.held_item) parts.push(t.holding(itemName(d.held_item.name, lang)));
  if (d.trade_species) parts.push(t.tradeFor(speciesName(d.trade_species.name, lang)));
  if (d.min_happiness) parts.push(t.friendship);
  if (d.min_beauty) parts.push(t.beauty);
  if (d.min_affection) parts.push(t.affection);
  if (d.known_move) parts.push(t.knowing(moveName(d.known_move.name, lang)));
  if (d.known_move_type) parts.push(t.knowingType(typeName(d.known_move_type.name, lang)));
  if (d.location) parts.push(t.at(locationName(d.location.name, lang)));
  if (d.gender === 1) parts.push(t.female);
  if (d.gender === 2) parts.push(t.male);
  if (d.time_of_day) parts.push(t.timeOfDay[d.time_of_day] ?? `(${d.time_of_day})`);
  if (d.party_species) parts.push(t.party(speciesName(d.party_species.name, lang)));
  if (d.party_type) parts.push(t.partyType(typeName(d.party_type.name, lang)));
  if (d.relative_physical_stats === 1) parts.push(t.atkGtDef);
  if (d.relative_physical_stats === -1) parts.push(t.atkLtDef);
  if (d.relative_physical_stats === 0) parts.push(t.atkEqDef);
  if (d.needs_overworld_rain) parts.push(t.rain);
  if (d.turn_upside_down) parts.push(t.upsideDown);
  return parts.join(", ").replace(/, \(/g, " (");
}

export interface EvoNode {
  id: number;
  slug: string;
  how: string;
}

/**
 * Flatten the chain into stages, dropping species from later generations.
 * A dropped species' evolutions take its place, so Gen 4 babies don't hide
 * their chain in Gen 3 (Happiny → Chansey → Blissey shows Chansey → Blissey).
 */
export function evolutionStages(chain: ChainLink, version: Version, lang: Lang): EvoNode[][] {
  const maxId = GENS[version.gen].maxId;
  const stages: EvoNode[][] = [];
  (function walk(node: ChainLink, depth: number) {
    const id = idFromUrl(node.species.url);
    if (id > maxId) {
      node.evolves_to.forEach((child) => walk(child, depth));
      return;
    }
    const how = depth === 0
      ? ""
      : [...new Set(detailsForVg(node.evolution_details, version.vg).map((d) => describeDetail(d, lang)))].join(" / ");
    (stages[depth] ??= []).push({ id, slug: node.species.name, how });
    node.evolves_to.forEach((child) => walk(child, depth + 1));
  })(chain, 0);
  return stages;
}

// ---------- moves ----------

export interface LearnedMove {
  slug: string;
  level: number;
  order: number | null;
}

/**
 * The moves a Pokémon knows when the game generates it at `level` (wild, gift):
 * walk the level-up learnset in order, add every move learned at or below that
 * level, skip ones already known, and let each new move push out the oldest.
 * Expects `levelUp` sorted the way movesByMethod sorts it.
 */
export function movesKnownAt(levelUp: LearnedMove[], level: number): Set<LearnedMove> {
  const learned = levelUp.filter((m) => m.level <= level);
  const known: string[] = [];
  for (const m of learned) {
    if (known.includes(m.slug)) continue;
    known.push(m.slug);
    if (known.length > 4) known.shift();
  }
  // Returns learnset entries rather than slugs: a move listed at several levels
  // is marked once, at its last listing up to `level`. (Relearning it doesn't
  // change its slot, so which moves get pushed out is decided above.)
  return new Set(known.map((slug) => learned.findLast((m) => m.slug === slug)!));
}

export function movesByMethod(p: Pokemon, vg: string): Record<LearnMethod, LearnedMove[]> {
  const groups = Object.fromEntries(MOVE_TABS.map((method) => [method, [] as LearnedMove[]])) as Record<LearnMethod, LearnedMove[]>;
  for (const m of p.moves) {
    for (const d of m.version_group_details) {
      if (d.version_group.name !== vg) continue;
      const method = d.move_learn_method.name as LearnMethod;
      groups[method]?.push({ slug: m.move.name, level: d.level_learned_at, order: d.order });
    }
  }
  // Same-level moves keep the game's learnset order: it decides which four a
  // freshly generated Pokémon knows (the last four at or below its level).
  const byOrder = (a: LearnedMove, b: LearnedMove) => (a.order ?? Infinity) - (b.order ?? Infinity);
  groups["level-up"].sort((a, b) => a.level - b.level || byOrder(a, b) || a.slug.localeCompare(b.slug));
  for (const k of ["machine", "egg", "tutor"] as const) groups[k].sort((a, b) => a.slug.localeCompare(b.slug));
  return groups;
}

// ---------- TMs / HMs ----------

/** A TM or HM slot in one game, e.g. HM01 or TM24. */
export interface MachineNumber {
  kind: "hm" | "tm";
  number: number;
}

// Generated by scripts/generate-machines.ts: { [versionGroup]: { [moveSlug]: "hm03" } }.
const MACHINE_ITEMS: Record<string, Record<string, string>> = MACHINES;

/** The TM/HM that teaches a move in the given game, if any. */
export function machineForVg(slug: string, vg: string): MachineNumber | null {
  const match = MACHINE_ITEMS[vg]?.[slug]?.match(/^(hm|tm)(\d+)$/);
  return match ? { kind: match[1] as MachineNumber["kind"], number: Number(match[2]) } : null;
}

/** E.g. "HM01" (or "VM01" in German). */
export const machineLabel = (m: MachineNumber, lang: Lang) =>
  `${STRINGS[lang].machineKinds[m.kind]}${String(m.number).padStart(2, "0")}`;

/** HMs first, then TMs, each by number; moves whose machine is unknown go last. */
export function groupByMachine<T extends { machine: MachineNumber | null }>(
  rows: T[],
): { kind: MachineNumber["kind"] | "other"; rows: T[] }[] {
  const byNumber = (a: T, b: T) => a.machine!.number - b.machine!.number;
  const groups: { kind: MachineNumber["kind"] | "other"; rows: T[] }[] = (["hm", "tm"] as const).map((kind) => ({
    kind,
    rows: rows.filter((r) => r.machine?.kind === kind).sort(byNumber),
  }));
  groups.push({ kind: "other", rows: rows.filter((r) => !r.machine) });
  return groups.filter((g) => g.rows.length);
}
