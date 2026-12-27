import type { ReactNode } from "react";
import {
  CAPTURE_POWERS, DEX_TIERS, STATUSES, ballOdds, conditionsIn, hpFromPercent, relevantConditions, toxicDiffers, wildMaxHp,
} from "../lib/catch";
import type { BallOdds, CatchConditions, CatchTarget } from "../lib/catch";
import { genOfVg } from "../lib/constants";
import { formatChance, formatTimes } from "../lib/format";
import { useLang, useT } from "../lib/i18n";
import { itemName } from "../lib/names";
import { dexNo, itemSprite } from "../lib/pokemon";
import { TypeBadge } from "./Badges";
import { PixelTitle, Select, TileButton } from "./ui";

/** A set of buttons under a label. */
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <PixelTitle as="h3" className="mb-2">
        {label}
      </PixelTitle>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Slider({ label, value, min, max, output, onChange }: {
  label: string; value: number; min: number; max: number; output: string; onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-2">
        <PixelTitle as="span">{label}</PixelTitle>
        <output className="font-bold tabular-nums">{output}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={output}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer accent-accent"
      />
    </label>
  );
}

function OddsTable({ odds }: { odds: BallOdds[] }) {
  const lang = useLang();
  const t = useT();
  const bonus = ({ effect }: BallOdds) => {
    if ("always" in effect) return t.always;
    if ("plus" in effect) return effect.plus > 0 ? `+${effect.plus}` : `−${-effect.plus}`;
    return `×${formatTimes(effect.times, lang)}`;
  };
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted">
          <th scope="col" className="py-2 font-semibold">{t.ball}</th>
          <th scope="col" className="px-2 py-2 text-right font-semibold">{t.bonus}</th>
          <th scope="col" className="py-2 text-right font-semibold">{t.chance}</th>
        </tr>
      </thead>
      <tbody>
        {odds.map((o) => (
          <tr key={o.slug} className="border-b border-[#20242d]">
            <th scope="row" className="py-1 text-left font-semibold">
              <span className="flex items-center gap-2">
                <img src={itemSprite(o.slug)} alt="" loading="lazy" className="pixel size-7 flex-none" />
                {itemName(o.slug, lang)}
              </span>
            </th>
            <td className="px-2 text-right tabular-nums text-muted">{bonus(o)}</td>
            <td className="w-[40%] text-right font-bold tabular-nums">
              <span className="flex items-center justify-end gap-3">
                <span aria-hidden="true" className="hidden h-2 flex-1 overflow-hidden rounded-sm bg-ink sm:block">
                  <span
                    className="block h-full"
                    style={{ width: `${o.chance * 100}%`, background: `hsl(${Math.round(o.chance * 120)} 55% 52%)` }}
                  />
                </span>
                <span className="min-w-16">{formatChance(o.chance, lang)}</span>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The odds of catching the Pokémon with every ball of the game, under conditions the user sets. */
export function CatchCalculator({ name, sprite, target, vg, onLevel, conditions, onConditions }: {
  name: string;
  sprite: string | null;
  target: CatchTarget;
  vg: string;
  onLevel: (level: number) => void;
  conditions: CatchConditions;
  onConditions: (c: CatchConditions) => void;
}) {
  const lang = useLang();
  const t = useT();
  const gen = genOfVg(vg);
  const c = conditionsIn(conditions, vg);
  const set = (change: Partial<CatchConditions>) => onConditions({ ...c, ...change });
  const show = relevantConditions(vg);

  const maxHp = wildMaxHp(target.baseHp, target.level);
  // Best first; equal ones keep their usual order.
  const odds = ballOdds(target, c, vg).sort((a, b) => b.chance - a.chance);

  const waterLabel = gen === 3 ? t.terrains.underwater : show.terrains.includes("fishing") ? t.terrains.surfing : t.terrains.water;
  const toggles = [
    ["caughtBefore", t.caughtBefore, true],
    ["dark", t.dark, show.dark],
    ["thickGrass", t.thickGrass, show.thickGrass],
    ["loveMatch", t.loveMatch, show.loveMatch],
  ] as const;
  const hpPresets = [[0, t.catchOneHp], [50, "50%"], [100, t.fullHp]] as const;

  return (
    <>
      <PixelTitle className="mb-4 pr-8">{t.catchCalculator}</PixelTitle>
      <div className="grid items-start gap-x-8 gap-y-6 min-[800px]:grid-cols-[360px_1fr]">
        <div>
          <div className="mb-5 flex items-center gap-4">
            <div className="tile grid size-20 flex-none place-items-center">
              {sprite && <img src={sprite} alt="" className="pixel max-h-18 max-w-18" />}
            </div>
            <div className="min-w-0">
              <div className="tabular-nums text-muted">{dexNo(target.speciesId)}</div>
              <h3 className="mb-1.5 text-xl font-bold leading-tight">{name}</h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {target.types.map((type) => (
                  <TypeBadge key={type} type={type} />
                ))}
              </div>
              <div className="mt-1.5 text-[13px] text-muted">
                {t.catchRate} <span className="tabular-nums">{target.rate} / 255</span>
              </div>
            </div>
          </div>

          <div className="space-y-5 text-[13px]">
            <Slider label={t.wildLevel} min={1} max={100} value={target.level} output={String(target.level)} onChange={onLevel} />
            <div>
              <Slider
                label={t.remainingHp}
                min={0}
                max={100}
                value={c.hpPercent}
                output={t.hpOf(hpFromPercent(maxHp, c.hpPercent), maxHp)}
                onChange={(hpPercent) => set({ hpPercent })}
              />
              <div className="mt-2 flex gap-2">
                {hpPresets.map(([percent, label]) => (
                  <TileButton
                    key={percent}
                    onClick={() => set({ hpPercent: percent })}
                    pressed={c.hpPercent === percent}
                    className="px-2.5 py-1 text-xs"
                  >
                    {label}
                  </TileButton>
                ))}
              </div>
            </div>

            <Group label={t.statusCondition}>
              {STATUSES.filter((s) => s !== "toxic" || toxicDiffers(vg)).map((s) => (
                <TileButton key={s} onClick={() => set({ status: s })} pressed={c.status === s} className="px-2.5 py-1 text-xs">
                  {t.statuses[s]}
                </TileButton>
              ))}
            </Group>

            {show.terrains.length > 0 && (
              <Group label={t.terrain}>
                {show.terrains.map((x) => (
                  <TileButton key={x} onClick={() => set({ terrain: x })} pressed={c.terrain === x} className="px-2.5 py-1 text-xs">
                    {x === "water" ? waterLabel : t.terrains[x]}
                  </TileButton>
                ))}
              </Group>
            )}

            <Group label={t.conditions}>
              {toggles.filter(([, , shown]) => shown).map(([key, label]) => (
                <TileButton key={key} onClick={() => set({ [key]: !c[key] })} pressed={c[key]} className="px-2.5 py-1 text-xs">
                  {label}
                </TileButton>
              ))}
            </Group>

            {/* The Timer Ball peaks after 30 turns up to Gen 4, after 10 from Gen 5 on. */}
            <Slider label={t.turn} min={1} max={31} value={c.turn} output={String(c.turn)} onChange={(turn) => set({ turn })} />
            {show.ownLevel && (
              <Slider
                label={t.ownLevel}
                min={1}
                max={100}
                value={c.ownLevel}
                output={String(c.ownLevel)}
                onChange={(ownLevel) => set({ ownLevel })}
              />
            )}

            {gen >= 5 && (
              <div className="flex flex-wrap gap-3">
                <Select label={t.dexCaught} value={String(c.dexTier)} onChange={(v) => set({ dexTier: Number(v) })}>
                  {DEX_TIERS.map((tier, i) => (
                    <option key={i} value={i}>
                      {tier.label}
                    </option>
                  ))}
                </Select>
                <Select label={t.capturePower} value={String(c.power)} onChange={(v) => set({ power: Number(v) })}>
                  {CAPTURE_POWERS[gen as 5 | 6].map((times, i) => (
                    <option key={i} value={i}>
                      {i ? t.powerLevel(i, formatTimes(times, lang)) : t.noPower}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>
        </div>

        <div>
          <PixelTitle as="h3">{t.chancePerBall}</PixelTitle>
          <OddsTable odds={odds} />
          <p className="mt-3 text-xs text-muted">{t.catchNote}</p>
        </div>
      </div>
    </>
  );
}
