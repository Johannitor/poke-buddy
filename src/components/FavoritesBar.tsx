import type { Favorites } from "../lib/favorites";
import { useLang, useT } from "../lib/i18n";
import { spriteFor } from "../lib/pokemon";
import { routeHref } from "../lib/route";
import type { Route } from "../lib/route";

/** Quick links to favorited Pokémon; each can be unfavorited in place. */
export function FavoritesBar({ favorites, route }: { favorites: Favorites; route: Route }) {
  const lang = useLang();
  const t = useT();
  if (!favorites.list.length) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-[13px]">
      <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-muted">{t.favorites}</span>
      {favorites.list.map((f) => (
        <span
          key={f.slug}
          className={`flex items-center rounded-full border bg-panel-2 ${
            f.slug === route.slug ? "border-accent" : "border-line"
          }`}
        >
          <a
            href={routeHref({ ...route, slug: f.slug, form: null })}
            className="flex items-center gap-1 py-0.5 pl-1 pr-1.5 no-underline hover:text-text"
          >
            <img src={spriteFor(f.id, route.gen)} alt="" loading="lazy" className="pixel size-7" />
            <span className="font-semibold">{f.names[lang]}</span>
          </a>
          <button
            onClick={() => favorites.toggle(f)}
            aria-label={t.unfavoriteName(f.names[lang])}
            title={t.unfavorite}
            className="mr-1 grid size-5 cursor-pointer place-items-center rounded-full text-muted hover:bg-line hover:text-text"
          >
            ×
          </button>
        </span>
      ))}
      <button
        onClick={favorites.clear}
        className="ml-auto cursor-pointer rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-text"
      >
        {t.clearAll}
      </button>
    </div>
  );
}
