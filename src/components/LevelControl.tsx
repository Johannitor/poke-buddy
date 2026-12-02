import { useT } from "../lib/i18n";
import { Bar } from "./Card";
import { PixelTitle } from "./ui";

/** Level shared by the move prediction and the stat calculator. */
export function LevelControl({ level, onLevel }: { level: number; onLevel: (lv: number) => void }) {
  const t = useT();
  return (
    <Bar className="gap-x-4 gap-y-2">
      <label className="flex flex-1 items-center gap-3">
        <PixelTitle as="span">{t.level}</PixelTitle>
        <input
          type="range"
          min={1}
          max={100}
          value={level}
          onChange={(e) => onLevel(Number(e.target.value))}
          className="min-w-32 max-w-[420px] flex-1 cursor-pointer accent-accent"
        />
        <output className="min-w-7 text-base font-bold tabular-nums text-text">{level}</output>
      </label>
      <span className="text-muted">
        <span className="mr-1.5 inline-block size-2.5 rounded-sm bg-accent align-middle" />
        {t.levelHint}
      </span>
    </Bar>
  );
}
