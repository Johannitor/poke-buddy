import { DEFAULT_CONDITIONS, ballOdds, catchLevel } from "../lib/catch";
import type { CatchTarget } from "../lib/catch";
import { formatChance } from "../lib/format";
import { useLang, useT } from "../lib/i18n";
import { CardSection } from "./Card";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";
import { PixelTitle, TileButton } from "./ui";

function Ball({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`size-4 ${filled ? "" : "opacity-25 grayscale"}`}>
      <path d="M1.5 8a6.5 6.5 0 0 1 13 0z" fill="#e3350d" />
      <path d="M1.5 8a6.5 6.5 0 0 0 13 0z" fill="#f4f4f4" />
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="#1d1d1d" strokeWidth="1.2" />
      <path d="M1.5 8h13" stroke="#1d1d1d" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="2.1" fill="#f4f4f4" stroke="#1d1d1d" strokeWidth="1.2" />
    </svg>
  );
}

function CalculatorIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">
      <path
        fillRule="evenodd"
        d="M3 1h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm1 2v3h8V3zm0 5v2h2V8zm3 0v2h2V8zm3 0v2h2V8zm-6 3v2h2v-2zm3 0v2h2v-2zm3 0v2h2v-2z"
      />
    </svg>
  );
}

/** Capture rate as a 0–5 ease scale, with the odds of a plain Poké Ball at the chosen level in its tooltip. */
export function CatchRate({ target, vg, onOpenCalculator }: { target: CatchTarget; vg: string; onOpenCalculator: () => void }) {
  const lang = useLang();
  const t = useT();
  const level = catchLevel(target.rate);
  const label = t.catchLevels[level];
  const chanceAt = (hpPercent: number) => {
    const odds = ballOdds(target, { ...DEFAULT_CONDITIONS, hpPercent }, vg);
    return formatChance(odds.find((o) => o.slug === "poke-ball")!.chance, lang);
  };
  const [odds, oddsDetail] = t.catchOdds(target.level, chanceAt(100), chanceAt(0));

  return (
    <CardSection className="mt-4 flex items-center gap-2 text-[13px]">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
        <PixelTitle className="mr-1">{t.catchRate}</PixelTitle>
        <Tooltip
          content={
            <>
              {odds}
              <br />
              {oddsDetail}
            </>
          }
        >
          {(trigger) => (
            <button type="button" {...trigger} className="flex cursor-help items-center gap-2">
              <span className="flex gap-0.5" role="img" aria-label={t.catchBalls(level)}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Ball key={i} filled={i < level} />
                ))}
              </span>
              <span className={`font-semibold ${HAS_TOOLTIP}`}>{label}</span>
              <span className="tabular-nums text-muted">{target.rate} / 255</span>
            </button>
          )}
        </Tooltip>
      </div>
      <TileButton
        type="button"
        onClick={onOpenCalculator}
        aria-haspopup="dialog"
        aria-label={t.catchCalculator}
        title={t.catchCalculator}
        className="flex-none p-1"
      >
        <CalculatorIcon />
      </TileButton>
    </CardSection>
  );
}
