import { useT } from "../lib/i18n";
import { catchChance, catchLevel } from "../lib/pokemon";
import { CardSection } from "./Card";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";
import { PixelTitle } from "./ui";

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

const percent = (p: number) => (p < 0.01 ? "<1%" : `${Math.round(p * 100)}%`);

/** Capture rate as a 0–5 ease scale, with the rough odds of a plain Poké Ball. */
export function CatchRate({ rate }: { rate: number }) {
  const t = useT();
  const level = catchLevel(rate);
  const label = t.catchLevels[level];
  const [odds, oddsDetail] = t.catchOdds(percent(catchChance(rate, "full")), percent(catchChance(rate, "one")));

  return (
    <CardSection className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
      <PixelTitle className="mr-1">{t.catchRate}</PixelTitle>
      <Tooltip
        content={
          <>
            {odds}
            <br />
            {oddsDetail}
            <span className="mt-1 block text-muted">{t.catchApprox}</span>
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
            <span className="tabular-nums text-muted">{rate} / 255</span>
          </button>
        )}
      </Tooltip>
    </CardSection>
  );
}
