// Regenerates the static data the app bundles, so search, the moves table and
// names in every language need no requests:
//   src/data/species.json   every species up to the newest supported gen, with its names
//   src/data/moves.json     the table's columns and names of every move up to that gen
//   src/data/machines.json  which TM/HM teaches each move in every supported game
//   src/data/names.json     names of types, abilities, move targets, Poké Balls, and the items and places evolutions use
// Reads the CSV files PokéAPI itself is built from, pinned to one upstream
// commit so regenerating is reproducible. Re-run after adding a game to GENS,
// a language to LANGS (or after bumping POKEAPI_COMMIT) with `npm run generate:data`.
import { writeFile } from "node:fs/promises";
import { BALLS, GENS, GEN_LIST, VG_RANK } from "../src/lib/constants.ts";
import type { Gen } from "../src/lib/constants.ts";
import { LANGS } from "../src/lib/lang.ts";
import type { Localized } from "../src/lib/lang.ts";
import type { MoveData } from "../src/lib/pokemon.ts";

// https://github.com/PokeAPI/pokeapi/tree/<commit>/data/v2/csv
const POKEAPI_COMMIT = "2bf639e5572812a67d2b94903fdcb9d095f5aeb2";
// PokéAPI keeps one name per language, the newest, but Gen VII and later renamed some moves,
// abilities and items (Foresight: "Gesichte" → "Scharfblick" in Gen VIII). This is the last
// commit from before Gen VII, so its names are the ones every supported game uses.
// Supporting a later gen needs names per gen instead.
const GEN6_NAMES_COMMIT = "d0909e1cc31b4bc0ff8af669254bd3ff6308108d";
const FIRST_HM = 101; // machines.csv numbers HMs from 101 (= HM01)

type Row = Record<string, string>;

/** Minimal RFC 4180 parser: quoted fields may contain commas, quotes ("") and newlines. */
function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const endField = () => {
    row.push(field);
    field = "";
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i]; // "" is an escaped quote
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") endField();
    else if (c === "\n") endRow();
    else if (c !== "\r") field += c;
  }
  if (field || row.length) endRow();
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

async function loadCsv(name: string, commit = POKEAPI_COMMIT): Promise<Row[]> {
  const url = `https://raw.githubusercontent.com/PokeAPI/pokeapi/${commit}/data/v2/csv/${name}.csv`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return parseCsv(await res.text());
}

/** Today's names, then the Gen VI ones: localizedNames lets later rows win, so new names only fill gaps. */
const loadNamesAsOfGen6 = async (name: string) =>
  (await Promise.all([loadCsv(name), loadCsv(name, GEN6_NAMES_COMMIT)])).flat();

const [
  moveRows, changelog, machineRows, versionGroups, types, damageClasses, targets, languages,
  speciesRows, speciesNames, typeNames, targetProse, items, locations, locationNames, evolutions, abilities,
] = await Promise.all(
  [
    "moves", "move_changelog", "machines", "version_groups", "types", "move_damage_classes", "move_targets", "languages",
    "pokemon_species", "pokemon_species_names", "type_names", "move_target_prose", "items", "locations", "location_names",
    "pokemon_evolution", "abilities",
  ].map((name) => loadCsv(name)),
);
const [moveNames, itemNames, abilityNames] = await Promise.all(["move_names", "item_names", "ability_names"].map(loadNamesAsOfGen6));

/** id → identifier lookup for one of the small reference tables. */
const identifiers = (rows: Row[]) => new Map(rows.map((r) => [r.id, r.identifier]));
const typeName = identifiers(types);
const damageClassName = identifiers(damageClasses);
const targetName = identifiers(targets);
const vgName = identifiers(versionGroups);
const moveSlug = identifiers(moveRows);

// ---------- names ----------

const languageId = new Map(languages.map((r) => [r.identifier, r.id]));

/** id → name in every language of LANGS; a missing translation falls back to English. */
function localizedNames(rows: Row[], idColumn: string, langColumn = "local_language_id"): Map<string, Localized> {
  const byLang = new Map(LANGS.map((lang) => [languageId.get(lang)!, lang]));
  const names = new Map<string, Partial<Localized>>();
  for (const r of rows) {
    const lang = byLang.get(r[langColumn]);
    if (lang && r.name) names.set(r[idColumn], { ...names.get(r[idColumn]), [lang]: r.name });
  }
  return new Map(
    [...names].filter(([, n]) => n.en).map(([id, n]) => [id, Object.fromEntries(LANGS.map((l) => [l, n[l] ?? n.en])) as Localized]),
  );
}

const moveName = localizedNames(moveNames, "move_id");

/** Empty CSV cells are nulls. */
const num = (cell: string) => (cell === "" ? null : Number(cell));

// ---------- machines.json: { [versionGroup]: { [moveSlug]: "hm03" } } ----------

const machineItem = (n: number) =>
  n >= FIRST_HM ? `hm${String(n - FIRST_HM + 1).padStart(2, "0")}` : `tm${String(n).padStart(2, "0")}`;

const vgs = Object.keys(VG_RANK).sort();
const machines: Record<string, Record<string, string>> = Object.fromEntries(vgs.map((vg) => [vg, {}]));
// HMs first, then TMs, each by number, so the JSON reads like the in-game list.
const machineOrder = (n: number) => (n >= FIRST_HM ? n - 1000 : n);
const supported = machineRows
  .filter((r) => vgName.get(r.version_group_id)! in machines)
  .sort((a, b) => machineOrder(Number(a.machine_number)) - machineOrder(Number(b.machine_number)));
for (const r of supported) machines[vgName.get(r.version_group_id)!][moveSlug.get(r.move_id)!] = machineItem(Number(r.machine_number));

for (const vg of vgs) {
  const count = Object.keys(machines[vg]).length;
  if (!count) throw new Error(`No machines found for ${vg}`);
  console.log(`${vg}: ${count} machines`);
}

// ---------- moves.json: { [moveSlug]: MoveData } ----------

const maxGen = Math.max(...GEN_LIST);
// A change at or before the oldest supported game never applies to it, so it's dropped.
const oldestRank = Math.min(...Object.values(VG_RANK));

const changesByMove = new Map<string, Row[]>();
for (const c of changelog
  .filter((c) => Number(c.changed_in_version_group_id) > oldestRank)
  .sort((a, b) => Number(a.changed_in_version_group_id) - Number(b.changed_in_version_group_id))) {
  changesByMove.set(c.move_id, [...(changesByMove.get(c.move_id) ?? []), c]);
}

function toMoveData(m: Row): MoveData {
  const past = (changesByMove.get(m.id) ?? []).map((c) => {
    // Only the fields that changed; an empty cell means "same as later".
    const entry: NonNullable<MoveData["past"]>[number] = { vg: Number(c.changed_in_version_group_id) };
    if (c.type_id) entry.type = typeName.get(c.type_id);
    if (c.power) entry.power = Number(c.power);
    if (c.accuracy) entry.accuracy = Number(c.accuracy);
    if (c.pp) entry.pp = Number(c.pp);
    if (c.effect_chance) entry.effectChance = Number(c.effect_chance);
    return entry;
  });
  return {
    names: moveName.get(m.id) ?? (Object.fromEntries(LANGS.map((l) => [l, m.identifier])) as Localized),
    type: typeName.get(m.type_id) ?? "unknown",
    category: damageClassName.get(m.damage_class_id) ?? "status",
    power: num(m.power),
    accuracy: num(m.accuracy),
    pp: num(m.pp),
    priority: Number(m.priority),
    target: targetName.get(m.target_id) ?? "",
    effectChance: num(m.effect_chance),
    ...(past.length ? { past } : {}),
  };
}

const moves = moveRows
  .filter((m) => Number(m.generation_id) <= maxGen && Number(m.id) < 10000) // 10000+ are Colosseum/XD shadow moves
  .sort((a, b) => Number(a.id) - Number(b.id))
  .map((m) => [m.identifier, toMoveData(m)] as const);
if (moves.length < 600) throw new Error(`Only ${moves.length} moves found`);
console.log(`${moves.length} moves`);

// ---------- species.json: { [speciesSlug]: { id, ...names } } ----------

const maxId = GENS[maxGen as Gen].maxId;
const speciesName = localizedNames(speciesNames, "pokemon_species_id");
const species = speciesRows
  .filter((r) => Number(r.id) <= maxId)
  .sort((a, b) => Number(a.id) - Number(b.id))
  .map((r) => [r.identifier, { id: Number(r.id), ...speciesName.get(r.id)! }] as const);
if (species.length !== maxId) throw new Error(`Found ${species.length} species, expected ${maxId}`);
console.log(`${species.length} species`);

// ---------- names.json: { types, abilities, targets, items, locations }, each { [slug]: names } ----------

/** slug → names for the given ids, in id order. */
function namesBySlug(rows: Row[], names: Map<string, Localized>, ids?: Set<string>) {
  return Object.fromEntries(
    rows
      .filter((r) => names.has(r.id) && (!ids || ids.has(r.id)))
      .sort((a, b) => Number(a.id) - Number(b.id))
      .map((r) => [r.identifier, names.get(r.id)!]),
  );
}

// Only the items and places that evolutions of supported species mention, plus the Poké Balls.
const supportedEvolutions = evolutions.filter((e) => Number(e.evolved_species_id) <= maxId);
const usedIds = (...columns: string[]) => new Set(supportedEvolutions.flatMap((e) => columns.map((c) => e[c]).filter(Boolean)));

const ballIds = items.filter((r) => (BALLS as readonly string[]).includes(r.identifier)).map((r) => r.id);
if (ballIds.length !== BALLS.length) throw new Error(`Found ${ballIds.length} balls, expected ${BALLS.length}`);

const abilityIds = abilities.filter((r) => r.is_main_series === "1" && Number(r.generation_id) <= maxGen).map((r) => r.id);

const names = {
  types: namesBySlug(types, localizedNames(typeNames, "type_id")),
  abilities: namesBySlug(abilities, localizedNames(abilityNames, "ability_id"), new Set(abilityIds)),
  targets: namesBySlug(targets, localizedNames(targetProse, "move_target_id")),
  items: namesBySlug(items, localizedNames(itemNames, "item_id"), new Set([...usedIds("trigger_item_id", "held_item_id"), ...ballIds])),
  locations: namesBySlug(locations, localizedNames(locationNames, "location_id"), usedIds("location_id")),
};
for (const [kind, map] of Object.entries(names)) console.log(`${Object.keys(map).length} ${kind}`);

// ---------- write ----------

const write = (file: string, text: string) => writeFile(new URL(`../src/data/${file}`, import.meta.url), text);
await write("machines.json", JSON.stringify(machines, null, 2) + "\n");
// One move per line keeps the file compact and its diffs readable.
await write("moves.json", `{\n${moves.map(([slug, m]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(m)}`).join(",\n")}\n}\n`);
await write("species.json", `{\n${species.map(([slug, s]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(s)}`).join(",\n")}\n}\n`);
await write(
  "names.json",
  `{\n${Object.entries(names)
    .map(([kind, map]) => `  ${JSON.stringify(kind)}: {\n${Object.entries(map).map(([slug, n]) => `    ${JSON.stringify(slug)}: ${JSON.stringify(n)}`).join(",\n")}\n  }`)
    .join(",\n")}\n}\n`,
);
console.log(`Wrote src/data/{machines,moves,species,names}.json from PokeAPI/pokeapi@${POKEAPI_COMMIT.slice(0, 10)}`);
