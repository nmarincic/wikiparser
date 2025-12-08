/**
 * Extracts word type (part of speech) from a Wiktionary section header
 *
 * Parses the Wortart template from German Wiktionary markup to identify
 * the grammatical category (e.g., "Substantiv", "Verb", "Adjektiv").
 *
 * @param {string} indicator - The section header text containing the Wortart template
 * @returns {string[]} Array of word types (Wortart), or empty array if none found
 *
 * @example
 * // Returns ["Substantiv"]
 * extractWordTypes("{{Wortart|Substantiv|Deutsch}}")
 *
 * @example
 * // Returns ["Substantiv", "Eigenname"]
 * extractWordTypes("{{Wortart|Substantiv|Deutsch}} {{Wortart|Eigenname|Deutsch}}")
 */
function extractWordTypes(indicator) {
  if (!indicator) {
    return [];
  }
  const regex = /{{[ ]*Wortart[ ]*\|[ ]*([\S ]+?)[ ]*\|[ ]*Deutsch[ ]*}}/g;
  const matchArray = [...indicator.matchAll(regex)];
  if (matchArray.length === 0) {
    return [];
  }
  return matchArray.map((item) => item[1]);
}

/**
 * Splits a Wiktionary entry into multiple word forms based on different roles
 *
 * Many words have multiple grammatical roles (e.g., "Hund" can be both a noun
 * and a surname). This function identifies section boundaries marked by === headers
 * and creates separate entries for each role, each with its own wikitext.
 *
 * @param {Object} entry - A Wiktionary entry object
 * @param {string} entry.word - The word being parsed (e.g., "Hund")
 * @param {string} entry.wikitext - The full wikitext content from Wiktionary
 * @returns {Object[]} Array of word objects, each representing a different role,
 *                     or empty array if no valid sections found
 *
 * @example
 * const entry = {
 *   word: "Hund",
 *   wikitext: "=== {{Wortart|Substantiv|Deutsch}} ===\n... === {{Wortart|Nachname|Deutsch}} ===\n..."
 * };
 * // Returns: [
 * //   { word: "Hund", wortart: ["Substantiv"], wikitext: "..." },
 * //   { word: "Hund", wortart: ["Nachname"], wikitext: "..." }
 * // ]
 * splitEntryByWordType(entry);
 */
function splitEntryByWordType(entry) {
  // Guard against missing or invalid entry
  if (!entry?.wikitext) {
    return [];
  }

  const word = entry.word;
  const wikitext = entry.wikitext;
  const result = [];
  const regex = /===\s*(.*?)\s*===/g;
  const matchArray = [...wikitext.matchAll(regex)];
  if (matchArray.length === 0) {
    return [];
  }

  // Find all section headers and their positions
  for (const match of matchArray) {
    result.push({
      indicator: match[1],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  // Adjust boundaries to capture content between sections
  for (let i = 0; i < result.length - 1; i++) {
    const tempEnd = result[i].end;
    result[i].end = result[i + 1].start - 1; // Set end to the next start - 1
    result[i].start = tempEnd;
  }
  // Set the last section to extend to the end of the text (slice is exclusive, so use length not length-1)
  result[result.length - 1].end = wikitext.length;

  // Create word objects with extracted wikitext for each section
  const wordObjects = result.map((item) => {
    return {
      word: word,
      wortart: extractWordTypes(item.indicator),
      wikitext: wikitext.slice(item.start, item.end).trim(),
    };
  });

  // Filter out entries without valid word types
  return wordObjects.filter((item) => item.wortart && item.wortart.length > 0);
}

/**
 * Processes multiple Wiktionary entries and extracts all word forms
 *
 * Takes an array of parsed entries and splits each one into individual word forms
 * based on different grammatical roles. This is a convenience function that applies
 * splitEntryByWordType to multiple entries.
 *
 * @param {Object[]} parsedEntries - Array of Wiktionary entry objects
 * @param {string} parsedEntries[].word - The word
 * @param {string} parsedEntries[].wikitext - The wikitext content
 * @returns {Object[]} Flat array of all word forms from all entries
 *
 * @example
 * const entries = [
 *   { word: "Hund", wikitext: "..." },
 *   { word: "Katze", wikitext: "..." }
 * ];
 * // Returns array with all word forms from both entries
 * const words = splitEntriesByWordType(entries);
 */
function splitEntriesByWordType(parsedEntries) {
  const individualWords = [];

  for (const entry of parsedEntries) {
    const words = splitEntryByWordType(entry);
    individualWords.push(...words);
  }

  return individualWords;
}

export { splitEntryByWordType, splitEntriesByWordType, extractWordTypes };
