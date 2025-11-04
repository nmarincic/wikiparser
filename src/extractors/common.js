/**
 * Common extractors that work for all word types
 */

import { applyRegexForProperty } from "./helpers.js";

/**
 * Extracts IPA pronunciation from wikitext
 *
 * Parses the {{Lautschrift}} (IPA) template from German Wiktionary markup
 * to extract phonetic pronunciation in International Phonetic Alphabet notation.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with IPA property added (array of IPA pronunciations)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "{{Lautschrift|hʊnt}}" };
 * const result = extractIPA(entry);
 * // Returns: { word: "Hund", wikitext: "...", IPA: ["hʊnt"] }
 */
function extractIPA(entry) {
  return applyRegexForProperty(
    entry,
    /{{Lautschrift\|([^}]+)}}/g,
    "IPA"
  );
}

/**
 * Extracts usage examples (Beispiele) from wikitext
 *
 * Parses the {{Beispiele}} section to extract example sentences that
 * demonstrate how the word is used in context. Each example is prefixed
 * with a meaning number (e.g., :[1], :[2]) and may include references.
 * Only extracts examples from the {{Beispiele}} section, not from other
 * sections like {{Synonyme}} or {{Bedeutungen}}.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with beispiele property added (array of example sentences)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "{{Beispiele}}\n:[1] Der Hund bellt.\n" };
 * const result = extractBeispiele(entry);
 * // Returns: { word: "Hund", wikitext: "...", beispiele: ["Der Hund bellt."] }
 */
function extractBeispiele(entry) {
  // Guard against missing or invalid wikitext
  if (!entry?.wikitext) {
    return entry;
  }

  // Find the {{Beispiele}} section
  const beispieleStart = entry.wikitext.indexOf("{{Beispiele}}");
  if (beispieleStart === -1) {
    return entry;
  }

  // Find the end of the section (next {{template}} or end of text)
  const textAfterBeispiele = entry.wikitext.substring(
    beispieleStart + "{{Beispiele}}".length
  );
  const nextSectionMatch = textAfterBeispiele.match(/\n{{/);
  const beispieleEnd = nextSectionMatch
    ? beispieleStart +
      "{{Beispiele}}".length +
      nextSectionMatch.index
    : entry.wikitext.length;

  // Extract just the Beispiele section
  const beispieleSection = entry.wikitext.substring(
    beispieleStart,
    beispieleEnd
  );

  // Extract all examples (lines starting with :[number])
  const regex = /:\[\d+\] (.*?)(?:<ref>.*?<\/ref>)?$/gm;
  const matches = [...beispieleSection.matchAll(regex)];

  if (matches.length === 0) {
    return entry;
  }

  const beispiele = matches.map((match) => match[1]);
  return Object.assign({}, entry, { beispiele });
}

export { extractIPA, extractBeispiele };
