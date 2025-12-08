/**
 * TypeScript declarations for wikiparser
 */

export interface WordEntry {
  word: string;
  wortart: string[];
  // Common properties
  IPA?: string[];
  bedeutungen?: string[];
  beispiele?: string[];
  // Noun properties
  article?: string[];
  nominativ_singular?: string[];
  nominativ_plural?: string[];
  nominativ_singular_m?: string[];
  nominativ_singular_f?: string[];
  nominativ_singular_n?: string[];
  genitiv_singular_m?: string[];
  genitiv_singular_f?: string[];
  genitiv_singular_n?: string[];
  genitiv_plural?: string[];
  dativ_singular_m?: string[];
  dativ_singular_f?: string[];
  dativ_singular_n?: string[];
  dativ_plural?: string[];
  akkusativ_singular_m?: string[];
  akkusativ_singular_f?: string[];
  akkusativ_singular_n?: string[];
  akkusativ_plural?: string[];
  // Verb properties
  praeteritum?: string[];
  hilfsverb?: string[];
  partizip_2?: string[];
  // Adjective properties
  positiv?: string[];
  komparativ?: string[];
  superlativ?: string[];
}

export interface ParseResult {
  processedWords: WordEntry[];
  rejectedEntries: string[];
}

export interface ParseOptions {
  silent?: boolean;
  timeout?: number;
}

/**
 * Parse multiple German words and extract their grammatical properties
 */
export function parseWords(
  words: string[],
  options?: ParseOptions
): Promise<ParseResult>;

/**
 * Parse a single German word and extract its grammatical properties
 * Returns all matching entries (e.g., noun, proper noun, surname)
 */
export function parseWord(
  word: string,
  options?: ParseOptions
): Promise<WordEntry[] | null>;
