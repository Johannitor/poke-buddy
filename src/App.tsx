import { useEffect } from "react";
import { GENS } from "./lib/constants";
import { useFavorites } from "./lib/favorites";
import { useHistory } from "./lib/history";
import { LangContext, useLangSetting } from "./lib/i18n";
import { SPECIES, speciesName } from "./lib/names";
import { useHashRoute } from "./lib/route";
import { STRINGS } from "./lib/strings";
import { Message } from "./components/Card";
import { FavoritesBar } from "./components/FavoritesBar";
import { Header } from "./components/Header";
import { Landing } from "./components/Landing";
import { PokemonView } from "./components/PokemonView";
import type { SearchBoxProps } from "./components/SearchBox";

export default function App() {
  const [route, navigate] = useHashRoute();
  const [lang, setLang] = useLangSetting();
  const t = STRINGS[lang];
  const favorites = useFavorites(route.vg);
  const history = useHistory(route.vg);
  // The species list is bundled, so it's ready on the first render.
  const list = SPECIES.filter((s) => s.id <= GENS[route.gen].maxId);
  const entry = route.slug ? list.find((s) => s.slug === route.slug) : undefined;

  // Every Pokémon shown in a game goes to the top of that game's history.
  useEffect(() => {
    if (entry) history.add(entry);
  }, [entry?.slug, route.vg]); // history.add changes every render

  const search: SearchBoxProps = {
    species: list,
    gen: route.gen,
    recent: history.list,
    onRemoveRecent: history.remove,
    onClearRecent: history.clear,
    onSelect: (s) => navigate({ ...route, slug: s.slug, form: null }),
  };

  let content;
  if (!route.slug) content = <Landing route={route} navigate={navigate} search={search} />;
  else if (!entry) content = <Message>{t.notInGen(speciesName(route.slug, lang), GENS[route.gen].roman)}</Message>;
  else {
    content = (
      <PokemonView
        entry={entry}
        version={{ gen: route.gen, vg: route.vg }}
        form={route.form ?? null}
        onForm={(form) => navigate({ ...route, form })}
        favorite={favorites.has(entry.slug)}
        onToggleFavorite={() => favorites.toggle(entry)}
      />
    );
  }

  return (
    <LangContext value={lang}>
      <div className="flex min-h-screen flex-col">
        <Header route={route} search={route.slug ? search : null} navigate={navigate} onLang={setLang} />
        <main className="mx-auto w-full max-w-[1200px] flex-1 p-5">
          <FavoritesBar favorites={favorites} route={route} />
          {content}
        </main>
        <footer className="mx-auto max-w-3xl space-y-1.5 px-4 pb-6 pt-4 text-center text-xs text-muted">
          <p>
            {t.footerThanks[0]}{" "}
            <a href="https://pokeapi.co" target="_blank" rel="noopener" className="font-semibold text-text underline">
              PokéAPI
            </a>{" "}
            {t.footerThanks[1]}
          </p>
          <p className="opacity-75">{t.disclaimer}</p>
        </footer>
      </div>
    </LangContext>
  );
}
