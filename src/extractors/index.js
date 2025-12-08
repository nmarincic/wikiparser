/**
 * Main extractor module - exports all extractors and orchestration function
 */

import { removeWikitext } from "./helpers.js";
import { extractIPA, extractBeispiele, extractBedeutungen } from "./common.js";
import {
  extractArticle,
  extractNominativeSingular,
  extractNominativePlural,
  extractNominativeSingularM,
  extractNominativeSingularF,
  extractNominativeSingularN,
  extractGenitivSingularM,
  extractGenitivSingularF,
  extractGenitivSingularN,
  extractGenitivPlural,
  extractDativSingularM,
  extractDativSingularF,
  extractDativSingularN,
  extractDativPlural,
  extractAkkusativSingularM,
  extractAkkusativSingularF,
  extractAkkusativSingularN,
  extractAkkusativPlural,
} from "./noun.js";
import { extractPraeteritum, extractHilfsverb, extractPartizip } from "./verb.js";
import { extractPositiv, extractKomparativ, extractSuperlativ } from "./adjective.js";

/**
 * Extracts all grammatical properties from an array of word entries
 *
 * Applies all available extractor functions in sequence to each word entry,
 * building up a complete grammatical profile. Each extractor adds properties
 * immutably, and the final step removes the raw wikitext markup.
 *
 * The extraction pipeline applies extractors in this order:
 * 1. Common properties (IPA, article)
 * 2. Noun forms (nominative, genitive, dative, accusative - all genders)
 * 3. Verb forms (Präteritum, auxiliary verb, past participle)
 * 4. Adjective forms (positive, comparative, superlative)
 * 5. Examples (Beispiele)
 * 6. Cleanup (remove wikitext)
 *
 * @param {Object[]} words - Array of word entry objects with wikitext
 * @returns {Object[]} Array of fully processed word objects with all properties extracted
 *
 * @example
 * const words = [
 *   { word: "Hund", wortart: ["Substantiv"], wikitext: "..." },
 *   { word: "laufen", wortart: ["Verb"], wikitext: "..." }
 * ];
 * const processed = extractAllProperties(words);
 * // Returns: [
 * //   { word: "Hund", wortart: ["Substantiv"], IPA: [...], article: [...], ... },
 * //   { word: "laufen", wortart: ["Verb"], hilfsverb: ["sein"], partizip_2: [...], ... }
 * // ]
 */
function extractAllProperties(words) {
  return words
    .map((entry) => extractIPA(entry))
    .map((entry) => extractArticle(entry))
    .map((entry) => extractNominativeSingular(entry))
    .map((entry) => extractNominativeSingularM(entry))
    .map((entry) => extractNominativeSingularF(entry))
    .map((entry) => extractNominativeSingularN(entry))
    .map((entry) => extractNominativePlural(entry))
    .map((entry) => extractGenitivSingularM(entry))
    .map((entry) => extractGenitivSingularF(entry))
    .map((entry) => extractGenitivSingularN(entry))
    .map((entry) => extractGenitivPlural(entry))
    .map((entry) => extractDativSingularM(entry))
    .map((entry) => extractDativSingularF(entry))
    .map((entry) => extractDativSingularN(entry))
    .map((entry) => extractDativPlural(entry))
    .map((entry) => extractAkkusativSingularM(entry))
    .map((entry) => extractAkkusativSingularF(entry))
    .map((entry) => extractAkkusativSingularN(entry))
    .map((entry) => extractAkkusativPlural(entry))
    .map((entry) => extractPraeteritum(entry))
    .map((entry) => extractHilfsverb(entry))
    .map((entry) => extractPartizip(entry))
    .map((entry) => extractPositiv(entry))
    .map((entry) => extractKomparativ(entry))
    .map((entry) => extractSuperlativ(entry))
    .map((entry) => extractBedeutungen(entry))
    .map((entry) => extractBeispiele(entry))
    .map((entry) => removeWikitext(entry));
}

export {
  // Re-export all individual extractors for direct use
  extractIPA,
  extractArticle,
  extractNominativeSingular,
  extractNominativeSingularM,
  extractNominativeSingularF,
  extractNominativeSingularN,
  extractNominativePlural,
  extractGenitivSingularM,
  extractGenitivSingularF,
  extractGenitivSingularN,
  extractGenitivPlural,
  extractDativSingularM,
  extractDativSingularF,
  extractDativSingularN,
  extractDativPlural,
  extractAkkusativSingularM,
  extractAkkusativSingularF,
  extractAkkusativSingularN,
  extractAkkusativPlural,
  extractPraeteritum,
  extractHilfsverb,
  extractPartizip,
  extractPositiv,
  extractKomparativ,
  extractSuperlativ,
  extractBedeutungen,
  extractBeispiele,
  removeWikitext,
  // Main orchestration function
  extractAllProperties,
};
