import { STAT_KEYS } from "../lib/constants";
import { useT } from "../lib/i18n";
import { minStat } from "../lib/pokemon";
import { Card } from "./Card";


export function StatCalculator({ stats, level }: { stats: Record<string, number>; level: number }) {
  const t = useT();
  const total = STAT_KEYS.reduce((sum, k) => sum + (stats[k] ?? 0), 0);
  const cell = "px-2 py-2 text-right tabular-nums";

  return (
    <Card title={t.statCalculator} className="mt-4">
      <p className="mb-2 text-[13px] text-muted">{t.statHint}</p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse whitespace-nowrap">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-wider text-muted">
              <th />
              {STAT_KEYS.map((k) => (
                <th key={k} className={`${cell} font-semibold`}>
                  {t.stats[k]}
                </th>
              ))}
              <th className={`${cell} font-semibold`}>{t.total}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[#20242d]">
              <td className="px-2 py-2 text-muted">{t.base}</td>
              {STAT_KEYS.map((k) => (
                <td key={k} className={cell}>
                  {stats[k]}
                </td>
              ))}
              <td className={`${cell} text-muted`}>{total}</td>
            </tr>
            <tr className="border-b border-[#20242d]">
              <td className="px-2 py-2 text-muted">{t.minAt(level)}</td>
              {STAT_KEYS.map((k) => (
                <td key={k} className={`${cell} font-bold`}>
                  {minStat(k, stats[k], level)}
                </td>
              ))}
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
