import type { ReactNode } from "react";
import { GENS, GEN_LIST, defaultGame, isGen } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import { LANGS } from "../lib/lang";
import type { Lang } from "../lib/lang";
import { routeHref } from "../lib/route";
import type { Route } from "../lib/route";
import { SearchBox } from "./SearchBox";
import type { SearchBoxProps } from "./SearchBox";

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="flex items-center overflow-hidden rounded-lg border border-line bg-panel-2">
      <span className="pl-2.5 pr-2 text-xs uppercase tracking-wide text-muted">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer bg-transparent px-2 py-1.5 outline-none [&>option]:bg-panel-2"
      >
        {children}
      </select>
    </label>
  );
}

export function Header({
  route,
  search,
  navigate,
  onLang,
}: {
  route: Route;
  search: SearchBoxProps | null; // null while the page shows its own search box
  navigate: (r: Route) => void;
  onLang: (lang: Lang) => void;
}) {
  const lang = useLang();
  const t = useT();
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-4 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur">
      <a href={routeHref({ ...route, slug: null, form: null })} className="text-[17px] font-bold no-underline">
        Poké<span className="text-accent">Buddy</span>
      </a>

      <div className="flex gap-2">
        <Select
          label={t.gen}
          value={String(route.gen)}
          onChange={(v) => {
            const gen = Number(v);
            if (isGen(gen)) navigate({ ...route, gen, vg: defaultGame(gen).vg });
          }}
        >
          {GEN_LIST.map((g) => (
            <option key={g} value={g}>
              {GENS[g].roman}
            </option>
          ))}
        </Select>
        <Select label={t.game} value={route.vg} onChange={(vg) => navigate({ ...route, vg })}>
          {GENS[route.gen].games.map((g) => (
            <option key={g.vg} value={g.vg}>
              {g.label[lang]}
            </option>
          ))}
        </Select>
      </div>

      <div className="ml-auto flex overflow-hidden rounded-lg border border-line bg-panel-2 text-xs font-semibold" role="group" aria-label={t.language}>
        {LANGS.map((l) => (
          <button
            key={l}
            onClick={() => onLang(l)}
            aria-pressed={l === lang}
            lang={l}
            className={`cursor-pointer px-2.5 py-2 uppercase ${l === lang ? "bg-accent/20 text-text" : "text-muted hover:text-text"}`}
          >
            {l}
          </button>
        ))}
      </div>

      {search && <SearchBox {...search} />}
    </header>
  );
}
