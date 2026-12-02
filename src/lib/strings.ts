// Every fixed UI text, per language. `de` must have the same shape as `en`, so a
// missing translation is a type error. Names from PokéAPI (Pokémon, moves,
// types, …) aren't here: they come from src/data/ or the API responses.
import type { Lang } from "./lang";

const en = {
  // app
  landingTitle: "Your Pokémon companion for Gen III–VI",
  landingIntro:
    "Types, matchups, evolutions, abilities, moves and stats for every Pokémon, as they are in the game you're playing.",
  pickGame: "Which game are you playing?",
  thenSearch: "Then search for a Pokémon",
  notInGen: (name: string, gen: string) => `${name} isn't available in Gen ${gen}.`,
  loadingPokemon: (name: string) => `Loading ${name}…`,
  failedPokemon: (name: string, error: string) => `Failed to load ${name} (${error}).`,
  footerThanks: ["All data comes from", "— thank you for making it free and open ♥"] as [string, string],
  disclaimer:
    "Unofficial fan project, not affiliated with or endorsed by Nintendo, The Pokémon Company, Game Freak, " +
    "Creatures Inc. or Niantic. Pokémon and all related names and images are trademarks of their respective owners.",

  // header
  gen: "Gen",
  game: "Game",
  language: "Language",
  searchPlaceholder: "Search Pokémon (name or #)…",
  recent: "Recent",
  clear: "Clear",
  removeFromHistory: "Remove from history",
  removeNameFromHistory: (name: string) => `Remove ${name} from history`,

  // favorites
  favorites: "Favorites",
  favorite: "Favorite",
  unfavorite: "Unfavorite",
  unfavoriteName: (name: string) => `Unfavorite ${name}`,
  clearAll: "Clear all",

  // overview
  form: "Form",
  battleOnly: "battle only",
  megaEvolution: "Mega Evolution",
  catchRate: "Catch rate",
  catchLevels: ["Extremely hard", "Very hard", "Hard", "Moderate", "Easy", "Very easy"],
  catchBalls: (level: number) => `${level} of 5 Poké Balls`,
  catchOdds: (full: string, one: string): [string, string] => ["Plain Poké Ball, no status condition:", `~${full} at full HP, ~${one} at 1 HP`],
  catchApprox: "Approximate; Gen 5's formula differs slightly.",
  abilities: "Abilities",
  hidden: "Hidden",
  abilitiesFailed: "Couldn't load abilities.",

  // level
  level: "Level",
  levelHint: "moves it knows when met at this level (wild / gift)",

  // moves
  moves: (game: string) => `Moves · ${game}`,
  moveTabs: { "level-up": "Level-up", machine: "TM / HM", egg: "Egg", tutor: "Tutor" },
  sameMovesAs: (name: string) => `Same moves as ${name}.`,
  noMoveData: "No move data for this game.",
  machineKinds: { hm: "HM", tm: "TM" },
  otherMachines: "Other",
  columns: { level: "Lv", number: "No.", move: "Move", type: "Type", category: "Category", power: "Pow", accuracy: "Acc", pp: "PP" },
  categories: { physical: "Physical", special: "Special", status: "Status" } as Record<string, string>,

  // move dialog
  close: "Close",
  loadingDescription: "Loading description…",
  descriptionFailed: (error: string) => `Couldn't load the description (${error}).`,
  effect: "Effect:",
  damage: "Damage:",
  facts: { power: "Power", accuracy: "Accuracy", pp: "PP", priority: "Priority", target: "Target", effectChance: "Effect chance" },

  // type matchups
  typeMatchups: "Type matchups",
  loading: "Loading…",
  typesFailed: "Couldn't load type data.",
  noEffectFrom: "No effect from",

  // evolution
  evolution: "Evolution",
  doesNotEvolve: "Does not evolve.",
  evo: {
    use: (item: string) => `Use ${item}`,
    trade: "Trade",
    shed: "Lv. 20, spare slot + Poké Ball",
    level: (lv: number) => `Lv. ${lv}`,
    levelUp: "Level up",
    holding: (item: string) => `holding ${item}`,
    tradeFor: (species: string) => `for ${species}`,
    friendship: "high friendship",
    beauty: "high Beauty",
    affection: "high affection",
    knowing: (move: string) => `knowing ${move}`,
    knowingType: (type: string) => `knowing a ${type} move`,
    at: (place: string) => `at ${place}`,
    female: "(female)",
    male: "(male)",
    timeOfDay: { day: "(day)", night: "(night)" } as Record<string, string>,
    party: (species: string) => `with ${species} in party`,
    partyType: (type: string) => `with a ${type} type in party`,
    atkGtDef: "Atk > Def",
    atkLtDef: "Atk < Def",
    atkEqDef: "Atk = Def",
    rain: "in rain",
    upsideDown: "holding the system upside down",
  },

  // stats
  statCalculator: "Stat calculator",
  statHint: "Min = 0 IVs, 0 EVs, hindering nature · level is set at the top",
  stats: { hp: "HP", attack: "Atk", defense: "Def", "special-attack": "SpA", "special-defense": "SpD", speed: "Spe" } as Record<string, string>,
  total: "Total",
  base: "Base",
  minAt: (level: number) => `Min · Lv ${level}`,
};

export type Strings = typeof en;

const de: Strings = {
  landingTitle: "Dein Pokémon-Begleiter für Gen III–VI",
  landingIntro:
    "Typen, Schwächen, Entwicklungen, Fähigkeiten, Attacken und Statuswerte jedes Pokémon – so, wie sie in deinem Spiel sind.",
  pickGame: "Welches Spiel spielst du?",
  thenSearch: "Dann such dir ein Pokémon aus",
  notInGen: (name, gen) => `${name} gibt es in Gen ${gen} nicht.`,
  loadingPokemon: (name) => `Lade ${name} …`,
  failedPokemon: (name, error) => `${name} konnte nicht geladen werden (${error}).`,
  footerThanks: ["Alle Daten stammen von", "– danke, dass ihr sie frei und offen bereitstellt ♥"],
  disclaimer:
    "Inoffizielles Fanprojekt, weder verbunden mit noch unterstützt von Nintendo, The Pokémon Company, Game Freak, " +
    "Creatures Inc. oder Niantic. Pokémon und alle zugehörigen Namen und Bilder sind Marken ihrer jeweiligen Inhaber.",

  gen: "Gen",
  game: "Spiel",
  language: "Sprache",
  searchPlaceholder: "Pokémon suchen (Name oder Nr.) …",
  recent: "Zuletzt",
  clear: "Leeren",
  removeFromHistory: "Aus dem Verlauf entfernen",
  removeNameFromHistory: (name) => `${name} aus dem Verlauf entfernen`,

  favorites: "Favoriten",
  favorite: "Zu Favoriten",
  unfavorite: "Aus Favoriten entfernen",
  unfavoriteName: (name) => `${name} aus Favoriten entfernen`,
  clearAll: "Alle entfernen",

  form: "Form",
  battleOnly: "nur im Kampf",
  megaEvolution: "Mega-Entwicklung",
  catchRate: "Fangrate",
  catchLevels: ["Extrem schwer", "Sehr schwer", "Schwer", "Mittel", "Leicht", "Sehr leicht"],
  catchBalls: (level) => `${level} von 5 Pokébällen`,
  catchOdds: (full, one) => ["Normaler Pokéball, ohne Statusproblem:", `~${full} bei vollen KP, ~${one} bei 1 KP`],
  catchApprox: "Ungefähr; in Gen 5 weicht die Formel leicht ab.",
  abilities: "Fähigkeiten",
  hidden: "Versteckt",
  abilitiesFailed: "Fähigkeiten konnten nicht geladen werden.",

  level: "Level",
  levelHint: "Attacken, die es beherrscht, wenn man ihm auf diesem Level begegnet (wild / Geschenk)",

  moves: (game) => `Attacken · ${game}`,
  moveTabs: { "level-up": "Level", machine: "TM / VM", egg: "Zucht", tutor: "Lehrer" },
  sameMovesAs: (name) => `Dieselben Attacken wie ${name}.`,
  noMoveData: "Keine Attackendaten für dieses Spiel.",
  machineKinds: { hm: "VM", tm: "TM" },
  otherMachines: "Sonstige",
  columns: { level: "Lv.", number: "Nr.", move: "Attacke", type: "Typ", category: "Kategorie", power: "Stä.", accuracy: "Gen.", pp: "AP" },
  categories: { physical: "Physisch", special: "Speziell", status: "Status" },

  close: "Schließen",
  loadingDescription: "Lade Beschreibung …",
  descriptionFailed: (error) => `Die Beschreibung konnte nicht geladen werden (${error}).`,
  effect: "Effekt:",
  damage: "Schaden:",
  facts: { power: "Stärke", accuracy: "Genauigkeit", pp: "AP", priority: "Priorität", target: "Ziel", effectChance: "Effektchance" },

  typeMatchups: "Typ-Schwächen",
  loading: "Lade …",
  typesFailed: "Typdaten konnten nicht geladen werden.",
  noEffectFrom: "Kein Effekt von",

  evolution: "Entwicklung",
  doesNotEvolve: "Entwickelt sich nicht.",
  evo: {
    use: (item) => `${item} verwenden`,
    trade: "Tausch",
    shed: "Lv. 20, freier Platz + Pokéball",
    level: (lv) => `Lv. ${lv}`,
    levelUp: "Levelaufstieg",
    holding: (item) => `trägt ${item}`,
    tradeFor: (species) => `gegen ${species}`,
    friendship: "hohe Freundschaft",
    beauty: "hohe Schönheit",
    affection: "hohe Zuneigung",
    knowing: (move) => `kann ${move}`,
    knowingType: (type) => `kann eine ${type}-Attacke`,
    at: (place) => `bei ${place}`,
    female: "(weiblich)",
    male: "(männlich)",
    timeOfDay: { day: "(Tag)", night: "(Nacht)" },
    party: (species) => `mit ${species} im Team`,
    partyType: (type) => `mit einem ${type}-Pokémon im Team`,
    atkGtDef: "Angr. > Vert.",
    atkLtDef: "Angr. < Vert.",
    atkEqDef: "Angr. = Vert.",
    rain: "bei Regen",
    upsideDown: "Konsole kopfüber halten",
  },

  statCalculator: "Statusrechner",
  statHint: "Min. = 0 DVs, 0 FP, ungünstiges Wesen · Level wird oben eingestellt",
  stats: { hp: "KP", attack: "Angr", defense: "Vert", "special-attack": "SpAng", "special-defense": "SpVert", speed: "Init" },
  total: "Summe",
  base: "Basis",
  minAt: (level) => `Min. · Lv. ${level}`,
};

export const STRINGS: Record<Lang, Strings> = { en, de };
