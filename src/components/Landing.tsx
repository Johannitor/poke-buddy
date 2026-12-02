import { GENS, GEN_LIST } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import type { Route } from "../lib/route";
import { PixelTitle, TileButton } from "./ui";

/** Shown when no Pokémon is open: what the app does, and a direct pick of gen and game. */
export function Landing({ route, navigate }: { route: Route; navigate: (r: Route) => void }) {
  const lang = useLang();
  const t = useT();

  return (
    <div className="mx-auto max-w-3xl py-[6vh] text-center">
      <h1 className="text-2xl font-bold sm:text-3xl">{t.landingTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-muted">{t.landingIntro}</p>

      <PixelTitle className="mb-4 mt-10">{t.pickGame}</PixelTitle>
      <div className="grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        {GEN_LIST.map((gen) => (
          <section key={gen} className="chatbox p-3">
            <PixelTitle as="h3" className="mb-2 px-1">
              {t.gen} {GENS[gen].roman}
            </PixelTitle>
            <div className="flex flex-col gap-2.5">
              {GENS[gen].games.map((game) => (
                <TileButton
                  key={game.vg}
                  onClick={() => navigate({ ...route, gen, vg: game.vg, slug: null, form: null })}
                  pressed={game.vg === route.vg}
                  className="px-3 py-2 text-left text-[13px]"
                >
                  {game.label[lang]}
                </TileButton>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
