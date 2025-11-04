/**
 * Core parser logic (reusable for CLI, API, MCP server)
 */

import { fetchMultipleEntries } from "./fetcher.js";
import { splitEntriesByWordType } from "./wikitext-splitter.js";
import { extractAllProperties } from "./extractors/index.js";

/**
 * Main parser function - processes German words and extracts grammatical properties
 *
 * This is the core parsing logic separated from CLI concerns, making it reusable
 * for different contexts (CLI, REST API, MCP server, library usage).
 *
 * Orchestrates the complete German Wiktionary parsing pipeline:
 * 1. Fetches multiple word entries from the Wiktionary API
 * 2. Splits entries by word type (handling words with multiple grammatical roles)
 * 3. Extracts all grammatical properties (IPA, articles, declensions, etc.)
 * 4. Returns the processed results
 *
 * @async
 * @param {string[]} words - Array of German words to parse
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.silent=false] - If true, suppresses progress logging
 * @returns {Promise<Object>} Object with processedWords and rejectedEntries arrays
 *
 * @example
 * const result = await parseWords(["Hund", "Katze"]);
 * console.log(result.processedWords); // Array of parsed word objects
 * console.log(result.rejectedEntries); // Array of words that failed to fetch
 */
async function parseWords(words, options = {}) {
  // Validate input
  if (!words || words.length === 0) {
    throw new Error("No words provided to parse");
  }

  // Fetch data from Wiktionary
  const { parsedEntries, rejectedEntries } = await fetchMultipleEntries(words, options);

  // Extract individual words from entries
  const individualWords = splitEntriesByWordType(parsedEntries);

  // Parse all grammatical properties
  const processedWords = extractAllProperties(individualWords);

  return { processedWords, rejectedEntries };
}

export { parseWords };
