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

  const beispiele = matches.map((match) => cleanWikitext(match[1]));
  return Object.assign({}, entry, { beispiele });
}

/**
 * Cleans wikitext markup from a string
 * - Converts [[link]] to link
 * - Converts [[display|target]] to display
 * - Converts {{L|target|display}} to display
 * - Removes {{K|...}} category templates
 * - Removes {{Beispiele fehlen}} markers
 * - Removes ''emphasis'' markers
 *
 * @param {string} text - Text with wikitext markup
 * @returns {string} Cleaned text
 */
function cleanWikitext(text) {
  return text
    // [[target|display]] -> display (wikitext format: target first, display second)
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1")
    // [[link]] -> link
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    // {{L|target|display}} -> display
    .replace(/\{\{L\|[^|]+\|([^}]+)\}\}/g, "$1")
    // {{K|category|...}} -> remove entirely
    .replace(/\{\{K\|[^}]+\}\}\s*/g, "")
    // {{Beispiele fehlen}} -> remove entirely
    .replace(/\{\{Beispiele fehlen\}\}/g, "")
    // Remove <ref>...</ref> tags and their contents
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    // Remove unclosed <ref> tags to end of string
    .replace(/<ref[^>]*>[\s\S]*/g, "")
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, "")
    // Remove <small>[number]</small> reference markers entirely
    .replace(/<small>\[\d+\]<\/small>/g, "")
    // Remove <sup>[number]</sup> reference markers entirely
    .replace(/<sup>\[\d+\]<\/sup>/g, "")
    // Convert <sub> digits to Unicode subscript (before removing small tags)
    .replace(/<sub>([0-9])<\/sub>/g, (_, digit) => "₀₁₂₃₄₅₆₇₈₉"[digit])
    // Remove any remaining <sub>...</sub> tags (keep content)
    .replace(/<\/?sub>/g, "")
    // Remove remaining <small> and </small> tags (but keep content)
    .replace(/<\/?small>/g, "")
    // Convert &nbsp; to regular space
    .replace(/&nbsp;/g, " ")
    // '''bold''' -> strip wiki bold markers (must come before '' to avoid leaving single quotes)
    .replace(/'''/g, "")
    // ''emphasis'' -> strip wiki emphasis markers entirely
    .replace(/''/g, "")
    // Convert German double quotation marks „word" to "word" (only for single words without spaces)
    .replace(/\u201E([^\u201C\u201D\s]+)[\u201C\u201D]/g, '"$1"')
    // Remove remaining German/typographic quotation marks (strip quotes around sentences)
    .replace(/[\u201E\u201C\u201D\u201F\u00AB\u00BB\u2039\u203A]/g, "")
    // Convert German single quotation marks (U+201A, U+2018, U+2019) to straight quote
    .replace(/[\u201A\u2018\u2019]/g, "'")
    // Convert ellipsis character to three dots with spaces
    .replace(/…/g, " ... ")
    // Normalize bracket spacing: [ ... ] -> [...]
    .replace(/\[\s*\.\.\.\s*\]/g, "[...]")
    // Clean up multiple spaces
    .replace(/\s+/g, " ")
    // Remove space before semicolon and comma (but not before periods which could be ellipsis)
    .replace(/ ([;,])/g, "$1")
    .trim();
}

/**
 * Extracts meanings/definitions (Bedeutungen) from wikitext
 *
 * Parses the {{Bedeutungen}} section to extract numbered definitions.
 * Returns a simple array of cleaned definition strings.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with bedeutungen property added (array of definition strings)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "{{Bedeutungen}}\n:[1] [[Haustier]]\n" };
 * const result = extractBedeutungen(entry);
 * // Returns: { word: "Hund", wikitext: "...", bedeutungen: ["Haustier"] }
 */
function extractBedeutungen(entry) {
  // Guard against missing or invalid wikitext
  if (!entry?.wikitext) {
    return entry;
  }

  // Find the {{Bedeutungen}} section
  const bedeutungenStart = entry.wikitext.indexOf("{{Bedeutungen}}");
  if (bedeutungenStart === -1) {
    return entry;
  }

  // Find the end of the section (next {{template}} or end of text)
  const textAfterBedeutungen = entry.wikitext.substring(
    bedeutungenStart + "{{Bedeutungen}}".length
  );
  const nextSectionMatch = textAfterBedeutungen.match(/\n{{/);
  const bedeutungenEnd = nextSectionMatch
    ? bedeutungenStart +
      "{{Bedeutungen}}".length +
      nextSectionMatch.index
    : entry.wikitext.length;

  // Extract just the Bedeutungen section
  const bedeutungenSection = entry.wikitext.substring(
    bedeutungenStart,
    bedeutungenEnd
  );

  // Extract all definitions (lines starting with :[number])
  const regex = /:\[\d+\] (.+)$/gm;
  const matches = [...bedeutungenSection.matchAll(regex)];

  if (matches.length === 0) {
    return entry;
  }

  // Return as array of cleaned definition strings
  const bedeutungen = matches.map((match) => cleanWikitext(match[1]));
  return Object.assign({}, entry, { bedeutungen });
}

export { extractIPA, extractBeispiele, extractBedeutungen };
