import { catchChance, catchLevel } from "../lib/pokemon";
import { HAS_TOOLTIP, Tooltip } from "./Tooltip";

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
  const { level, label } = catchLevel(rate);
  const full = percent(catchChance(rate, "full"));
  const one = percent(catchChance(rate, "one"));

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-3 text-[13px]">
      <h2 className="mr-1 text-xs font-semibold uppercase tracking-widest text-muted">Catch rate</h2>
      <Tooltip
        content={
          <>
            Plain Poké Ball, no status condition:
            <br />~{full} at full HP, ~{one} at 1 HP
            <span className="mt-1 block text-muted">Approximate; Gen 5's formula differs slightly.</span>
          </>
        }
      >
        {(t) => (
          <button type="button" {...t} className="flex cursor-help items-center gap-2">
            <span className="flex gap-0.5" role="img" aria-label={`${level} of 5 Poké Balls`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Ball key={i} filled={i < level} />
              ))}
            </span>
            <span className={`font-semibold ${HAS_TOOLTIP}`}>{label}</span>
            <span className="tabular-nums text-muted">{rate} / 255</span>
          </button>
        )}
      </Tooltip>
    </div>
  );
}
