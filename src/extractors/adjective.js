/**
 * Extractors for German adjectives
 */

import { applyRegexForProperty } from "./helpers.js";

/**
 * Extracts positive form (base form) of adjective from wikitext
 *
 * Parses German adjective comparison tables to extract the positive form,
 * which is the basic, uncomparative form of the adjective.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with positiv property added (array of positive forms)
 *
 * @example
 * const entry = { word: "schnell", wikitext: "Positiv=schnell\n" };
 * const result = extractPositiv(entry);
 * // Returns: { word: "schnell", wikitext: "...", positiv: ["schnell"] }
 */
function extractPositiv(entry) {
  return applyRegexForProperty(
    entry,
    /Positiv[ ]*[\*]*=([\S]+?)\n/g,
    "positiv"
  );
}

/**
 * Extracts comparative form of adjective from wikitext
 *
 * Parses German adjective comparison tables to extract the comparative form,
 * used for comparing two things (e.g., "schneller" = "faster").
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with komparativ property added (array of comparative forms)
 *
 * @example
 * const entry = { word: "schnell", wikitext: "Komparativ=schneller\n" };
 * const result = extractKomparativ(entry);
 * // Returns: { word: "schnell", wikitext: "...", komparativ: ["schneller"] }
 */
function extractKomparativ(entry) {
  return applyRegexForProperty(
    entry,
    /Komparativ[ ]*[\*]*=([\S]+?)\n/g,
    "komparativ"
  );
}

/**
 * Extracts superlative form of adjective from wikitext
 *
 * Parses German adjective comparison tables to extract the superlative form,
 * used to express the highest degree (e.g., "am schnellsten" = "fastest").
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with superlativ property added (array of superlative forms)
 *
 * @example
 * const entry = { word: "schnell", wikitext: "Superlativ=schnellsten\n" };
 * const result = extractSuperlativ(entry);
 * // Returns: { word: "schnell", wikitext: "...", superlativ: ["schnellsten"] }
 */
function extractSuperlativ(entry) {
  return applyRegexForProperty(
    entry,
    /Superlativ[ ]*[\*]*=([\S]+?)\n/g,
    "superlativ"
  );
}

export { extractPositiv, extractKomparativ, extractSuperlativ };
