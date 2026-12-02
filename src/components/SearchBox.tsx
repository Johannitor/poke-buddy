import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Gen } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import { LANGS } from "../lib/lang";
import type { Lang } from "../lib/lang";
import { dexNo, spriteFor } from "../lib/pokemon";
import type { SpeciesEntry } from "../lib/types";

const MAX_RESULTS = 8;

// "Flabébé" → "flabebe", "Nidoran♀" → "nidoran"; umlauts lose their dots ("Glühschwein" → "gluhschwein").
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");

interface Match {
  species: SpeciesEntry;
  alias: string | null; // the other language's name, when that's what matched
}

/** 0: a name starts with the query, 1: contains it, 2: no match. */
const score = (name: string, q: string) => (norm(name).startsWith(q) ? 0 : norm(name).includes(q) ? 1 : 2);

/** Matches names in every language, ranked by the best one; shown in `lang`. */
function findMatches(species: SpeciesEntry[], q: string, lang: Lang): Match[] {
  q = q.trim();
  if (!q) return [];
  if (/^#?\d+$/.test(q)) {
    const n = String(Number(q.replace("#", "")));
    return species.filter((s) => String(s.id).startsWith(n)).slice(0, MAX_RESULTS).map((s) => ({ species: s, alias: null }));
  }
  const nq = norm(q);
  if (!nq) return [];
  const ranked: (Match & { rank: number })[] = [];
  for (const s of species) {
    const own = score(s.names[lang], nq);
    const other = LANGS.filter((l) => l !== lang).map((l) => ({ name: s.names[l], rank: score(s.names[l], nq) }));
    const best = Math.min(own, ...other.map((o) => o.rank));
    if (best === 2) continue;
    const alias = own === best ? null : other.find((o) => o.rank === best)!.name;
    ranked.push({ species: s, alias, rank: best });
  }
  return ranked.sort((a, b) => a.rank - b.rank).slice(0, MAX_RESULTS); // stable: keeps dex order within a rank
}

/** The keyboard shortcut that focuses the search box, as shown to the user. */
const SEARCH_SHORTCUT = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

export type SearchBoxProps = Parameters<typeof SearchBox>[0];

export function SearchBox({
  species,
  gen,
  recent,
  onRemoveRecent,
  onClearRecent,
  onSelect,
  large = false,
}: {
  species: SpeciesEntry[];
  gen: Gen;
  recent: SpeciesEntry[]; // shown while the box is empty
  onRemoveRecent: (slug: string) => void;
  onClearRecent: () => void;
  onSelect: (s: SpeciesEntry) => void;
  large?: boolean; // full width and taller, for the landing page
}) {
  const lang = useLang();
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setActive] = useState(0);
  const showRecent = !query.trim();
  const matches: Match[] = showRecent ? recent.map((s) => ({ species: s, alias: null })) : findMatches(species, query, lang);
  const active = Math.min(selected, matches.length - 1); // removing a recent entry can shorten the list

  // Ctrl/⌘+K anywhere, or "/" when not typing elsewhere, jumps to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
      const modK = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey);
      if (modK || (e.key === "/" && !typing)) {
        e.preventDefault();
        document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
        input.current?.focus();
        input.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const choose = (s: SpeciesEntry) => {
    setQuery("");
    input.current?.blur();
    onSelect(s);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!matches.length) return;
      e.preventDefault();
      setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
    } else if (e.key === "Enter") {
      if (matches[active]) choose(matches[active].species);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={`relative ${large ? "w-full text-base" : "min-w-48 max-w-md flex-1"}`}>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${large ? "left-4 size-5" : "left-3 size-4"} fill-none stroke-muted stroke-[1.6]`}
      >
        <circle cx="7" cy="7" r="4.75" />
        <path d="m10.5 10.5 3.75 3.75" strokeLinecap="round" />
      </svg>
      <input
        ref={input}
        type="search"
        value={query}
        placeholder={t.searchPlaceholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => {
          setActive(0);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        className={`peer w-full border border-line bg-panel-2 outline-none ${large ? "rounded-xl py-3.5 pl-12 pr-4" : "rounded-lg py-2 pl-9 pr-3"} placeholder:text-muted focus:border-[#4a5263]`}
      />
      <kbd className={`pointer-events-none absolute max-sm:hidden ${large ? "right-3" : "right-2"} top-1/2 -translate-y-1/2 rounded-[5px] border border-b-2 border-line bg-panel px-1.5 font-sans text-[11px] text-muted peer-focus:hidden peer-[:not(:placeholder-shown)]:hidden`}>
        {SEARCH_SHORTCUT}
      </kbd>

      {open && matches.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-[380px] overflow-y-auto rounded-lg border border-line bg-panel-2 p-1 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          {showRecent && (
            <li className="flex items-center px-2 pb-1 pt-0.5 text-xs font-semibold uppercase tracking-widest text-muted">
              {t.recent}
              <button
                onMouseDown={(e) => {
                  e.preventDefault();
                  onClearRecent();
                }}
                className="ml-auto cursor-pointer rounded px-1.5 font-normal normal-case tracking-normal hover:text-text"
              >
                {t.clear}
              </button>
            </li>
          )}
          {matches.map(({ species: s, alias }, i) => (
            <li
              key={s.id}
              // mousedown (not click) so the choice lands before the input's blur closes the list
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1 ${i === active ? "bg-[#2b303b]" : ""}`}
            >
              <img src={spriteFor(s.id, gen)} alt="" loading="lazy" className="pixel size-9" />
              <span>
                {s.names[lang]}
                {alias && <span className="ml-1.5 text-xs text-muted">{alias}</span>}
              </span>
              <span className="ml-auto text-xs tabular-nums text-muted">{dexNo(s.id)}</span>
              {showRecent && (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRemoveRecent(s.slug);
                  }}
                  aria-label={t.removeNameFromHistory(s.names[lang])}
                  title={t.removeFromHistory}
                  className="grid size-5 cursor-pointer place-items-center rounded-full text-muted hover:bg-line hover:text-text"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
