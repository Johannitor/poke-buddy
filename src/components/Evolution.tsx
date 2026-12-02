import { useLang, useT } from "../lib/i18n";
import { speciesName } from "../lib/names";
import { routeHref } from "../lib/route";
import type { ChainLink } from "../lib/pokeapi-types";
import { evolutionStages, spriteFor } from "../lib/pokemon";
import type { Version } from "../lib/types";
import { Card } from "./Card";
import { Tooltip } from "./Tooltip";
import type { TriggerProps } from "./Tooltip";

// Stages share the width and line up from the top; all cards have the same
// height, so parallel branches (e.g. Wurmple) stay in matching rows.
export function Evolution({ chain, currentId, version }: { chain: ChainLink; currentId: number; version: Version }) {
  const lang = useLang();
  const t = useT();
  const stages = evolutionStages(chain, version, lang);

  return (
    <Card title={t.evolution}>
      {stages.length < 2 ? (
        <p className="text-muted">{t.doesNotEvolve}</p>
      ) : (
        <div className="flex items-start gap-1.5">
          {stages.map((stage, i) => (
            <div key={i} className="contents">
              {i > 0 && <span className="mt-[46px] flex-none text-base text-muted">→</span>}
              <div
                className={
                  stage.length > 3
                    ? "grid min-w-0 flex-[2_1_0] grid-cols-2 gap-1.5"
                    : "flex min-w-0 flex-[1_1_0] flex-col gap-1.5"
                }
              >
                {stage.map((s) => {
                  const card = (t?: TriggerProps) => (
                    <a
                      key={s.id}
                      {...t}
                      href={routeHref({ ...version, slug: s.slug })}
                      className={`flex h-[134px] min-w-0 flex-col items-center rounded-lg border bg-panel-2 p-1.5 text-center no-underline hover:border-[#4a5263] ${
                        s.id === currentId ? "border-accent" : "border-transparent"
                      }`}
                    >
                      <img src={spriteFor(s.id, version.gen)} alt="" loading="lazy" className="pixel size-14 flex-none" />
                      <span className="max-w-full truncate text-[13px] font-semibold">{speciesName(s.slug, lang)}</span>
                      {s.how && <span className="line-clamp-4 text-[11px] leading-[1.3] text-muted">{s.how}</span>}
                    </a>
                  );
                  // The full condition, for when it's cut off; the link navigates, so hover/focus only.
                  return s.how ? (
                    <Tooltip key={s.id} content={s.how} activate={false}>
                      {card}
                    </Tooltip>
                  ) : (
                    card()
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
