/**
 * Extractors for German verbs
 */

import { applyRegexForProperty } from "./helpers.js";

/**
 * Extracts Präteritum (simple past) form from wikitext
 *
 * Parses German verb conjugation tables to extract the Präteritum form
 * in first person singular (ich). This is the simple past tense used in
 * written German for narration and formal contexts.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with praeteritum property added (array of Präteritum forms)
 *
 * @example
 * const entry = { word: "laufen", wikitext: "Präteritum_ich=lief\n" };
 * const result = extractPraeteritum(entry);
 * // Returns: { word: "laufen", wikitext: "...", praeteritum: ["lief"] }
 */
function extractPraeteritum(entry) {
  return applyRegexForProperty(
    entry,
    /Präteritum_ich[ ]*[\*]*=([\S]+?)\n/g,
    "praeteritum"
  );
}

/**
 * Extracts auxiliary verb (Hilfsverb) for verbs
 *
 * Parses German verb conjugation tables to identify which auxiliary verb
 * (haben or sein) is used to form the perfect tenses. This is essential
 * for correctly conjugating German verbs in compound tenses.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with hilfsverb property added (array with "haben" or "sein")
 *
 * @example
 * const entry = { word: "laufen", wikitext: "Hilfsverb=sein\n" };
 * const result = extractHilfsverb(entry);
 * // Returns: { word: "laufen", wikitext: "...", hilfsverb: ["sein"] }
 */
function extractHilfsverb(entry) {
  return applyRegexForProperty(
    entry,
    /Hilfsverb[ ]*[\*]*=([\S]+?)\n/g,
    "hilfsverb"
  );
}

/**
 * Extracts past participle (Partizip II) from wikitext
 *
 * Parses German verb conjugation tables to extract the past participle form.
 * This is used with auxiliary verbs (haben/sein) to form perfect tenses.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with partizip_2 property added (array of past participles)
 *
 * @example
 * const entry = { word: "laufen", wikitext: "Partizip II=gelaufen\n" };
 * const result = extractPartizip(entry);
 * // Returns: { word: "laufen", wikitext: "...", partizip_2: ["gelaufen"] }
 */
function extractPartizip(entry) {
  return applyRegexForProperty(
    entry,
    /Partizip II[ ]*[\*]*=([\S]+?)\n/g,
    "partizip_2"
  );
}

export { extractPraeteritum, extractHilfsverb, extractPartizip };
