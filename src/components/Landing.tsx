import { GENS, GEN_LIST } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import type { Route } from "../lib/route";
import { SearchBox } from "./SearchBox";
import type { SearchBoxProps } from "./SearchBox";

/** Shown when no Pokémon is open: what the app does, and a direct pick of gen and game. */
export function Landing({ route, navigate, search }: { route: Route; navigate: (r: Route) => void; search: SearchBoxProps }) {
  const lang = useLang();
  const t = useT();

  return (
    <div className="mx-auto max-w-3xl py-[6vh] text-center">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.landingTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-muted">{t.landingIntro}</p>

      <h2 className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-muted">{t.pickGame}</h2>
      <div className="grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        {GEN_LIST.map((gen) => (
          <section key={gen} className="rounded-xl border border-line bg-panel p-3">
            <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-widest text-muted">
              {t.gen} {GENS[gen].roman}
            </h3>
            <div className="flex flex-col gap-1.5">
              {GENS[gen].games.map((game) => {
                const selected = game.vg === route.vg;
                return (
                  <button
                    key={game.vg}
                    onClick={() => navigate({ ...route, gen, vg: game.vg, slug: null, form: null })}
                    aria-pressed={selected}
                    className={`cursor-pointer rounded-lg border bg-panel-2 px-3 py-2 text-left text-[13px] ${
                      selected ? "border-accent text-text" : "border-transparent text-muted hover:border-line hover:text-text"
                    }`}
                  >
                    {game.label[lang]}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-muted">{t.thenSearch}</h2>
      <div className="text-left">
        <SearchBox {...search} large />
      </div>
    </div>
  );
}
