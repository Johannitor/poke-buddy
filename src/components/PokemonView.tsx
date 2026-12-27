import { useState } from "react";
import { getJSON } from "../lib/api";
import { GENS } from "../lib/constants";
import { useAsync, useDocumentTitle } from "../lib/hooks";
import { useLang, useT } from "../lib/i18n";
import { useLevel } from "../lib/level";
import type { Lang } from "../lib/lang";
import type { EvolutionChain, Pokemon, PokemonForm, PokemonSpecies } from "../lib/pokeapi-types";
import { DEFAULT_CONDITIONS, captureRateFor } from "../lib/catch";
import type { CatchTarget } from "../lib/catch";
import {
  LATEST_RANK, abilitiesForGen, dexNo, localName, localized, introducedBy, spriteFor, statsForGen, typesForGen,
  varietiesInGame, varietyLabel, varietyTitle,
} from "../lib/pokemon";
import type { Variety } from "../lib/pokemon";
import type { Route } from "../lib/route";
import type { SpeciesEntry, Version } from "../lib/types";
import { Abilities } from "./Abilities";
import { TypeBadge } from "./Badges";
import { Card, CardSection, Message } from "./Card";
import { CatchCalculator } from "./CatchCalculator";
import { CatchRate } from "./CatchRate";
import { Dialog } from "./Dialog";
import { Evolution } from "./Evolution";
import { MoveDialog } from "./MoveDialog";
import { LevelControl } from "./LevelControl";
import { Moves } from "./Moves";
import { StatCalculator } from "./StatCalculator";
import { TypeMatchups } from "./TypeMatchups";
import { TileButton } from "./ui";

// A variety's default form shares its name, so it can be fetched without the
// (much larger) Pokémon resource; that tells us which game introduced it.
const loadForm = (name: string) => getJSON<PokemonForm>(`/pokemon-form/${name}/`).catch(() => null);

async function loadPokemon(id: number) {
  const species = await getJSON<PokemonSpecies>(`/pokemon-species/${id}/`);
  const forms = await Promise.all(species.varieties.map((v) => loadForm(v.pokemon.name)));

  // Skip forms from games newer than the ones we support (Alolan, Gigantamax, …).
  const wanted = species.varieties
    .map((v, i) => ({ ref: v, form: forms[i] }))
    .filter(({ ref, form }) => ref.is_default || (form && introducedBy(form, LATEST_RANK)));

  const [varieties, chain] = await Promise.all([
    Promise.all(
      wanted.map(async ({ ref, form }): Promise<Variety> => ({
        pokemon: await getJSON<Pokemon>(ref.pokemon.url),
        form,
        isDefault: ref.is_default,
      })),
    ),
    getJSON<EvolutionChain>(species.evolution_chain.url),
  ]);
  return { species, varieties, chain };
}

type Loaded = Awaited<ReturnType<typeof loadPokemon>>;

/** The varieties available in the game, the default one, and the one to show. */
function pickVariety({ species, varieties }: Loaded, form: string | null, vg: string, lang: Lang) {
  const speciesName = localName(species.names, species.name, lang);
  const available = varietiesInGame(varieties, vg);
  const base = available.find((v) => v.isDefault) ?? available[0];
  // A form that doesn't exist in this game (e.g. a Mega before X/Y) falls back to the default.
  const current = available.find((v) => v.pokemon.name === form) ?? base;
  return { speciesName, available, base, current, name: varietyTitle(current, speciesName, lang) };
}

export function PokemonView({
  entry,
  route,
  navigate,
  favorite,
  onToggleFavorite,
}: {
  entry: SpeciesEntry;
  route: Route;
  navigate: (r: Route) => void;
  favorite: boolean;
  onToggleFavorite: () => void;
}) {
  const version: Version = { gen: route.gen, vg: route.vg };
  const form = route.form ?? null;
  const onForm = (form: string | null) => navigate({ ...route, form });
  const state = useAsync(() => loadPokemon(entry.id), [entry.id]);
  const [level, setLevel] = useLevel();
  const [openMove, setOpenMove] = useState<string | null>(null);
  const lang = useLang();
  const t = useT();
  // The catch calculator; its conditions are kept here so they survive switching to another Pokémon.
  const [catching, setCatching] = useState(false);
  const [conditions, setConditions] = useState(DEFAULT_CONDITIONS);
  useDocumentTitle(state.status === "done" ? pickVariety(state.data, form, version.vg, lang).name : entry.names[lang]);

  if (state.status === "loading") return <Message>{t.loadingPokemon(entry.names[lang])}</Message>;
  if (state.status === "error") return <Message error>{t.failedPokemon(entry.names[lang], state.error.message)}</Message>;

  const { species, chain } = state.data;
  const { speciesName, available, base, current, name } = pickVariety(state.data, form, version.vg, lang);
  const { pokemon } = current;

  // Some forms have no learnset of their own for a game (e.g. Deoxys in Emerald is
  // filed under Speed Forme); borrow one from the default form, else any other form.
  const hasMoves = (v: Variety) =>
    v.pokemon.moves.some((m) => m.version_group_details.some((d) => d.version_group.name === version.vg));
  const movesFrom = [current, base, ...available].find(hasMoves) ?? current;

  const game = GENS[version.gen].games.find((g) => g.vg === version.vg)!;
  const versionSprites = pokemon.sprites.versions?.[game.sprite[0]]?.[game.sprite[1]];
  const sprite =
    (version.gen === 5 && versionSprites?.animated?.front_default) ||
    versionSprites?.front_default ||
    (current.isDefault ? spriteFor(species.id, version.gen) : pokemon.sprites.front_default);
  const genus = localized(species.genera, lang)?.genus ?? "";
  const types = typesForGen(pokemon, version.gen);
  const battleOnly = current.form?.is_battle_only;

  // Battle-only forms (Megas, …) are never wild, so the default form is the one to catch.
  const wild = battleOnly ? base : current;
  const wildStats = statsForGen(wild.pokemon, version.gen);
  const target: CatchTarget = {
    speciesId: species.id,
    rate: captureRateFor(species.id, species.capture_rate, version.vg),
    level,
    types: typesForGen(wild.pokemon, version.gen),
    baseHp: wildStats.hp,
    baseSpeed: wildStats.speed,
    weight: wild.pokemon.weight,
  };

  return (
    <>
      <LevelControl level={level} onLevel={setLevel} />
      <div className="grid items-start gap-4 min-[900px]:grid-cols-[396px_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <div className="flex items-center gap-4">
              <div className="tile grid size-28 flex-none place-items-center">
                {sprite && <img src={sprite} alt={name} className="pixel max-h-24 max-w-24" />}
              </div>
              <div className="min-w-0">
                <div className="tabular-nums text-muted">{dexNo(species.id)}</div>
                <h1 className="flex items-center gap-2 text-2xl font-bold leading-tight">
                  {name}
                  <button
                    onClick={onToggleFavorite}
                    aria-pressed={favorite}
                    aria-label={favorite ? t.unfavorite : t.favorite}
                    title={favorite ? t.unfavorite : t.favorite}
                    className={`cursor-pointer text-xl leading-none ${favorite ? "text-[#f5c542]" : "text-muted hover:text-text"}`}
                  >
                    {favorite ? "★" : "☆"}
                  </button>
                </h1>
                <div className="mb-2 text-[13px] text-muted">
                  {genus}
                  {battleOnly && <> · {current.form?.is_mega ? `${t.megaEvolution}, ` : ""}{t.battleOnly}</>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {types.map((type) => (
                    <TypeBadge key={type} type={type} />
                  ))}
                </div>
              </div>
            </div>

            {available.length > 1 && (
              <CardSection className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label={t.form}>
                {available.map((v) => (
                  <TileButton
                    key={v.pokemon.name}
                    onClick={() => onForm(v.isDefault ? null : v.pokemon.name)}
                    pressed={v === current}
                    className="px-3 py-1 text-xs"
                  >
                    {varietyLabel(v, speciesName, lang)}
                  </TileButton>
                ))}
              </CardSection>
            )}

            <CatchRate target={target} vg={version.vg} onOpenCalculator={() => setCatching(true)} />
            <Abilities abilities={abilitiesForGen(pokemon, version.gen)} version={version} />
          </Card>

          <TypeMatchups types={types} gen={version.gen} />
          <Evolution chain={chain.chain} currentId={species.id} version={version} />
        </div>

        <Moves
          pokemon={movesFrom.pokemon}
          vg={version.vg}
          gameLabel={game.label[lang]}
          level={level}
          note={movesFrom === current ? null : t.sameMovesAs(varietyTitle(movesFrom, speciesName, lang))}
          onOpenMove={setOpenMove}
        />
      </div>

      <StatCalculator stats={statsForGen(pokemon, version.gen)} level={level} />
      <Dialog open={catching} onClose={() => setCatching(false)} label={t.catchCalculator} className="w-[min(960px,calc(100vw-32px))]">
        {catching && (
          <CatchCalculator
            name={varietyTitle(wild, speciesName, lang)}
            sprite={wild === current ? sprite : spriteFor(species.id, version.gen)}
            target={target}
            vg={version.vg}
            onLevel={setLevel}
            conditions={conditions}
            onConditions={setConditions}
          />
        )}
      </Dialog>
      <MoveDialog slug={openMove} vg={version.vg} onClose={() => setOpenMove(null)} />
    </>
  );
}
