import { useEffect, useState } from "react";

// One level for the whole app, whatever the gen or game; kept across visits.
const LEVEL_KEY = "poke-buddy:level";
const DEFAULT_LEVEL = 50;

function loadLevel(): number {
  try {
    const saved = Number(localStorage.getItem(LEVEL_KEY));
    return Number.isInteger(saved) && saved >= 1 && saved <= 100 ? saved : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL; // storage blocked
  }
}

/** The level used for move prediction and the stat calculator; persisted in localStorage. */
export function useLevel(): [number, (level: number) => void] {
  const [level, setLevel] = useState(loadLevel);
  useEffect(() => {
    try {
      localStorage.setItem(LEVEL_KEY, String(level));
    } catch {
      // storage blocked or full; persisting is best-effort
    }
  }, [level]);
  return [level, setLevel];
}
