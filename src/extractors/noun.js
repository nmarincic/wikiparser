/**
 * Extractors for German nouns and pronouns
 * Includes article/gender and all declension forms
 */

import { applyRegexForProperty } from "./helpers.js";

/**
 * Extracts grammatical article (der/die/das) from wikitext
 *
 * Parses the Genus (grammatical gender) from German noun declension tables
 * and maps the gender abbreviations (m/f/n) to their corresponding articles.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with article property added (array with "der", "die", or "das")
 *
 * @example
 * const entry = { word: "Katze", wikitext: "Genus=f\n" };
 * const result = extractArticle(entry);
 * // Returns: { word: "Katze", wikitext: "...", article: ["die"] }
 */
function extractArticle(entry) {
  const result = applyRegexForProperty(entry, /Genus=(.)/g, "article");
  if (!result.article) {
    return result;
  }

  // Map gender abbreviations to articles immutably
  const mappedArticles = result.article.map((gender) => {
    switch (gender) {
      case "m":
        return "der";
      case "f":
        return "die";
      case "n":
        return "das";
      default:
        return gender; // In case of unexpected values
    }
  });

  // Return new object with mapped articles (immutable)
  return Object.assign({}, result, { article: mappedArticles });
}

/**
 * Extracts nominative singular form from wikitext
 *
 * Parses German noun declension tables to extract the nominative singular
 * form. This is the basic singular form used as the subject of a sentence.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with nominativ_singular property added (array of singular forms)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "Nominativ Singular=Hund\n" };
 * const result = extractNominativeSingular(entry);
 * // Returns: { word: "Hund", wikitext: "...", nominativ_singular: ["Hund"] }
 */
function extractNominativeSingular(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular[ ]*\d*=([\S]+?)\n/g,
    "nominativ_singular"
  );
}

/**
 * Extracts nominative plural form from wikitext
 */
function extractNominativePlural(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Plural[ ]*\d*=([\S]+?)\n/g,
    "nominativ_plural"
  );
}

/**
 * Extracts nominative singular masculine form from wikitext
 */
function extractNominativeSingularM(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular m[ ]*[\*]*=([\S]+?)\n/g,
    "nominativ_singular_m"
  );
}

/**
 * Extracts nominative singular feminine form from wikitext
 */
function extractNominativeSingularF(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular f[ ]*[\*]*=([\S]+?)\n/g,
    "nominativ_singular_f"
  );
}

/**
 * Extracts nominative singular neuter form from wikitext
 */
function extractNominativeSingularN(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular n[ ]*[\*]*=([\S]+?)\n/g,
    "nominativ_singular_n"
  );
}

/**
 * Extracts genitive singular masculine form from wikitext
 */
function extractGenitivSingularM(entry) {
  return applyRegexForProperty(
    entry,
    /Genitiv Singular m[ ]*[\*]*=([\S]+?)\n/g,
    "genitiv_singular_m"
  );
}

/**
 * Extracts genitive singular feminine form from wikitext
 */
function extractGenitivSingularF(entry) {
  return applyRegexForProperty(
    entry,
    /Genitiv Singular f[ ]*[\*]*=([\S]+?)\n/g,
    "genitiv_singular_f"
  );
}

/**
 * Extracts genitive singular neuter form from wikitext
 */
function extractGenitivSingularN(entry) {
  return applyRegexForProperty(
    entry,
    /Genitiv Singular n[ ]*[\*]*=([\S]+?)\n/g,
    "genitiv_singular_n"
  );
}

/**
 * Extracts genitive plural form from wikitext
 */
function extractGenitivPlural(entry) {
  return applyRegexForProperty(
    entry,
    /Genitiv Plural[ ]*[\*]*=([\S]+?)\n/g,
    "genitiv_plural"
  );
}

/**
 * Extracts dative singular masculine form from wikitext
 */
function extractDativSingularM(entry) {
  return applyRegexForProperty(
    entry,
    /Dativ Singular m[ ]*[\*]*=([\S]+?)\n/g,
    "dativ_singular_m"
  );
}

/**
 * Extracts dative singular feminine form from wikitext
 */
function extractDativSingularF(entry) {
  return applyRegexForProperty(
    entry,
    /Dativ Singular f[ ]*[\*]*=([\S]+?)\n/g,
    "dativ_singular_f"
  );
}

/**
 * Extracts dative singular neuter form from wikitext
 */
function extractDativSingularN(entry) {
  return applyRegexForProperty(
    entry,
    /Dativ Singular n[ ]*[\*]*=([\S]+?)\n/g,
    "dativ_singular_n"
  );
}

/**
 * Extracts dative plural form from wikitext
 */
function extractDativPlural(entry) {
  return applyRegexForProperty(
    entry,
    /Dativ Plural[ ]*[\*]*=([\S]+?)\n/g,
    "dativ_plural"
  );
}

/**
 * Extracts accusative singular masculine form from wikitext
 */
function extractAkkusativSingularM(entry) {
  return applyRegexForProperty(
    entry,
    /Akkusativ Singular m[ ]*[\*]*=([\S]+?)\n/g,
    "akkusativ_singular_m"
  );
}

/**
 * Extracts accusative singular feminine form from wikitext
 */
function extractAkkusativSingularF(entry) {
  return applyRegexForProperty(
    entry,
    /Akkusativ Singular f[ ]*[\*]*=([\S]+?)\n/g,
    "akkusativ_singular_f"
  );
}

/**
 * Extracts accusative singular neuter form from wikitext
 */
function extractAkkusativSingularN(entry) {
  return applyRegexForProperty(
    entry,
    /Akkusativ Singular n[ ]*[\*]*=([\S]+?)\n/g,
    "akkusativ_singular_n"
  );
}

/**
 * Extracts accusative plural form from wikitext
 */
function extractAkkusativPlural(entry) {
  return applyRegexForProperty(
    entry,
    /Akkusativ Plural[ ]*[\*]*=([\S]+?)\n/g,
    "akkusativ_plural"
  );
}

export {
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
};
