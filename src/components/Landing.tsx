import { GENS, GEN_LIST } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import type { Route } from "../lib/route";

/** Shown when no Pokémon is open: what the app does, and a direct pick of gen and game. */
export function Landing({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const lang = useLang();
  const t = useT();

  return (
    <div className="mx-auto max-w-3xl py-[6vh] text-center">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.landingTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-muted">{t.landingIntro}</p>

      <h2 className="pixel-title mb-4 mt-10">{t.pickGame}</h2>
      <div className="grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        {GEN_LIST.map((gen) => (
          <section key={gen} className="chatbox p-3">
            <h3 className="pixel-title mb-2 px-1">
              {t.gen} {GENS[gen].roman}
            </h3>
            <div className="flex flex-col gap-2.5">
              {GENS[gen].games.map((game) => {
                const selected = game.vg === route.vg;
                return (
                  <button
                    key={game.vg}
                    onClick={() => navigate({ ...route, gen, vg: game.vg, slug: null, form: null })}
                    aria-pressed={selected}
                    className={`tile tile-hover cursor-pointer px-3 py-2 text-left text-[13px] ${
                      selected ? "tile-pressed text-text" : "text-muted hover:text-text"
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
    </div>
  );
}
