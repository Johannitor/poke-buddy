import type { Favorites } from "../lib/favorites";
import { useLang, useT } from "../lib/i18n";
import { spriteFor } from "../lib/pokemon";
import { routeHref } from "../lib/route";
import type { Route } from "../lib/route";
import { Bar } from "./Card";
import { PixelTitle, RemoveButton, TileButton, hoverTile } from "./ui";

/** Quick links to favorited Pokémon; each can be unfavorited in place. */
export function FavoritesBar({ favorites, route }: { favorites: Favorites; route: Route }) {
  const lang = useLang();
  const t = useT();
  if (!favorites.list.length) return null;

  return (
    <Bar className="gap-2">
      <PixelTitle as="span" className="mr-1">
        {t.favorites}
      </PixelTitle>
      {favorites.list.map((f) => (
        <span key={f.slug} className={`${hoverTile(f.slug === route.slug)} flex items-center`}>
          <a
            href={routeHref({ ...route, slug: f.slug, form: null })}
            className="flex items-center gap-1 py-0.5 pl-1 pr-1.5 no-underline hover:text-text"
          >
            <img src={spriteFor(f.id, route.gen)} alt="" loading="lazy" className="pixel size-7" />
            <span className="font-semibold">{f.names[lang]}</span>
          </a>
          <RemoveButton
            onClick={() => favorites.toggle(f)}
            aria-label={t.unfavoriteName(f.names[lang])}
            title={t.unfavorite}
            className="mr-1"
          />
        </span>
      ))}
      <TileButton onClick={favorites.clear} className="ml-auto px-2.5 py-1 text-xs">
        {t.clearAll}
      </TileButton>
    </Bar>
  );
}
