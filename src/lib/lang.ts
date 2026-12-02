// Kept free of React and JSON imports: scripts/generate-data.ts imports it under plain Node.

/** Supported UI languages; English is the fallback for anything untranslated. */
export const LANGS = ["en", "de"] as const;
export type Lang = (typeof LANGS)[number];

/** A text in every supported language. */
export type Localized = Record<Lang, string>;
