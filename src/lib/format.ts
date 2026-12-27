import type { Lang } from "./lang";

/** A 0–1 chance as a percentage with one decimal; only a certain one reads 100%, and only an impossible one 0%. */
export function formatChance(p: number, lang: Lang): string {
  const percent = (n: number) => n.toLocaleString(lang, { style: "percent", maximumFractionDigits: 1 });
  if (p > 0 && p < 0.001) return `< ${percent(0.001)}`;
  return percent(p < 1 ? Math.min(p, 0.999) : 1);
}

/** A multiplier, e.g. 3.5 (or "3,5" in German). */
export const formatTimes = (n: number, lang: Lang) => n.toLocaleString(lang, { maximumFractionDigits: 1 });
