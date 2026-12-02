import { Fragment, useState } from "react";
import { MOVE_TABS } from "../lib/constants";
import type { LearnMethod } from "../lib/constants";
import { useLang, useT } from "../lib/i18n";
import type { Pokemon } from "../lib/pokeapi-types";
import { groupByMachine, machineForVg, machineLabel, moveForVg, movesByMethod, movesKnownAt } from "../lib/pokemon";
import type { LearnedMove, MachineNumber, MoveInfo } from "../lib/pokemon";
import { CategoryBadge, TypeBadge } from "./Badges";
import { Card } from "./Card";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";

const TH = "border-b border-line px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-muted";
const TD = "px-2 py-[7px]";
const NUM = "text-right tabular-nums";

interface MoveRow {
  learned: LearnedMove;
  info: MoveInfo;
  machine: MachineNumber | null;
}

function NumCell({ value }: { value: number | null }) {
  return value ? <td className={`${TD} ${NUM}`}>{value}</td> : <td className={`${TD} ${NUM} text-[#565d6c]`}>—</td>;
}

function PowerCell({ m }: { m: MoveInfo }) {
  const lang = useLang();
  if (m.power) return <NumCell value={m.power} />;
  if (m.powerLabel.en !== "—") {
    return (
      <td className={`${TD} ${NUM} text-xs font-semibold text-gold`}>
        {m.powerNote ? (
          <Tooltip content={m.powerNote[lang]}>
            {(trigger) => (
              <button type="button" {...trigger} className={HAS_TOOLTIP}>
                {m.powerLabel[lang]}
              </button>
            )}
          </Tooltip>
        ) : (
          m.powerLabel[lang]
        )}
      </td>
    );
  }
  return <NumCell value={null} />;
}

export function Moves({ pokemon, vg, gameLabel, level, note = null, onOpenMove }: {
  pokemon: Pokemon;
  vg: string;
  gameLabel: string;
  level: number;
  note?: string | null;
  onOpenMove: (slug: string) => void;
}) {
  const lang = useLang();
  const t = useT();
  const groups = movesByMethod(pokemon, vg);
  const [tab, setTab] = useState<LearnMethod>("level-up");
  // Fall back to the first non-empty tab (e.g. a Pokémon with no egg moves).
  const current = groups[tab].length ? tab : (MOVE_TABS.find((method) => groups[method].length) ?? "level-up");
  const list = groups[current];
  const showLevel = current === "level-up";
  const showMachine = current === "machine";

  // All from the bundled move data, so the table renders without any requests.
  const rows: MoveRow[] = list.map((learned) => ({
    learned,
    info: moveForVg(learned.slug, vg),
    machine: machineForVg(learned.slug, vg),
  }));
  // The TM / HM tab is split into HMs and TMs; other tabs are one untitled section.
  const sections = showMachine
    ? groupByMachine(rows).map((g) => ({ title: g.kind === "other" ? t.otherMachines : t.machineKinds[g.kind], rows: g.rows }))
    : [{ title: null, rows }];
  const columnCount = 6 + (showLevel || showMachine ? 1 : 0);

  const known = movesKnownAt(groups["level-up"], level);

  // Level-up tab only: highlight the predicted moveset, fade moves not learned yet.
  const rowState = (lm: LearnedMove) =>
    !showLevel ? "" : known.has(lm) ? "bg-accent/10 shadow-[inset_3px_0_0_var(--color-accent)]" : lm.level > level ? "opacity-40" : "";

  return (
    <Card title={t.moves(gameLabel)}>
      <div className="mb-3 flex flex-wrap gap-1">
        {MOVE_TABS.filter((method) => groups[method].length).map((method) => (
          <button
            key={method}
            onClick={() => setTab(method)}
            className={`cursor-pointer rounded-full border bg-panel-2 px-3 py-1 text-[13px] ${
              method === current ? "border-accent text-text" : "border-line text-muted"
            }`}
          >
            {t.moveTabs[method]}
            <span className="ml-1 text-[11px] opacity-60">{groups[method].length}</span>
          </button>
        ))}
      </div>

      {note && <p className="mb-3 text-[13px] text-muted">{note}</p>}

      {!list.length ? (
        <p className="text-muted">{t.noMoveData}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap tabular-nums">
            <thead>
              <tr>
                {showLevel && <th className={TH}>{t.columns.level}</th>}
                {showMachine && <th className={TH}>{t.columns.number}</th>}
                <th className={TH}>{t.columns.move}</th>
                <th className={TH}>{t.columns.type}</th>
                <th className={TH}>{t.columns.category}</th>
                <th className={`${TH} text-right`}>{t.columns.power}</th>
                <th className={`${TH} text-right`}>{t.columns.accuracy}</th>
                <th className={`${TH} text-right`}>{t.columns.pp}</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <Fragment key={section.title ?? "all"}>
                  {section.title && (
                    <tr>
                      <th colSpan={columnCount} className={`${TH} bg-panel-2 pt-3`}>
                        {section.title}
                        <span className="ml-1.5 font-normal opacity-60">{section.rows.length}</span>
                      </th>
                    </tr>
                  )}
                  {section.rows.map(({ learned: lm, info: d, machine }) => (
                    <tr key={`${lm.slug}-${lm.level}`} onClick={() => onOpenMove(lm.slug)} className={`cursor-pointer border-b border-[#20242d] hover:bg-[#1b1f27] ${rowState(lm)}`}>
                      {showLevel && <td className={`${TD} w-px text-muted`}>{lm.level || "—"}</td>}
                      {showMachine && <td className={`${TD} w-px text-muted`}>{machine ? machineLabel(machine, lang) : "—"}</td>}
                      <td className={`${TD} font-medium`}>{d.names[lang]}</td>
                      <td className={TD}>
                        <TypeBadge type={d.type} />
                      </td>
                      <td className={TD}>
                        <CategoryBadge category={d.category} />
                      </td>
                      <PowerCell m={d} />
                      <NumCell value={d.accuracy} />
                      <NumCell value={d.pp} />
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
