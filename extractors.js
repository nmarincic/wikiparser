/**
 * Applies a regex pattern to extract a property from wikitext
 *
 * Generic helper function that searches wikitext using a regex and adds
 * the matched values as a new property on the entry object.
 *
 * @param {Object} entry - Word entry with wikitext
 * @param {RegExp} regex - Regular expression to match
 * @param {string} fieldName - Property name to add to the entry
 * @returns {Object} Entry with added property
 */
function applyRegexForProperty(entry, regex, fieldName) {
  const result = entry.wikitext.matchAll(regex);
  if (result == undefined) {
    return entry;
  }
  const parsingRes = [...result].map((item) => item[1]);
  if (parsingRes.length === 0) {
    return entry;
  }
  return Object.assign({}, entry, { [fieldName]: parsingRes });
}

/**
 * Extracts IPA pronunciation from wikitext
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with IPA property added
 */
function extractIPA(entry) {
  return applyRegexForProperty(
    entry,
    /{{[ ]*Lautschrift[ ]*\|(.*?)[ ]*}}/g,
    "IPA"
  );
}

/**
 * Extracts nominative plural form from wikitext
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with nominativ_plural property added
 */
function extractNominativePlural(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Plural[ ]*\d*=([\S]+?)\n/g,
    "nominativ_plural"
  );
}

/**
 * Extracts nominative singular form from wikitext
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with nominativ_singular property added
 */
function extractNominativeSingular(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular[ ]*\d*=([\S]+?)\n/g,
    "nominativ_singular"
  );
}

/**
 * Extracts auxiliary verb (Hilfsverb) for verbs
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with hilfsverb property added
 */
function extractHilfsverb(entry) {
  return applyRegexForProperty(
    entry,
    /Hilfsverb[ ]*[\*]*=([\S]+?)\n/g,
    "hilfsverb"
  );
}

/**
 * Extracts past participle (Partizip II) for verbs
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with partizip property added
 */
function extractPartizip(entry) {
  return applyRegexForProperty(
    entry,
    /Partizip II[ ]*\**=([\S]+?)\n/g,
    "partizip_2"
  );
}

/**
 * Extracts positive form of adjectives
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with positiv property added
 */
function extractPositiv(entry) {
  return applyRegexForProperty(entry, /Positiv[ ]*=(\S+?)\n/g, "positiv");
}

/**
 * Extracts comparative form of adjectives
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with komparativ property added
 */
function extractKomparativ(entry) {
  return applyRegexForProperty(entry, /Komparativ[ ]*=(\S+?)\n/g, "komparativ");
}

/**
 * Extracts superlative form of adjectives
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with superlativ property added
 */
function extractSuperlativ(entry) {
  return applyRegexForProperty(entry, /Superlativ[ ]*=(\S+?)\n/g, "superlativ");
}

/**
 * Extracts and converts article (grammatical gender) to der/die/das
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry with article property added
 */
function extractArticle(entry) {
  const result = applyRegexForProperty(entry, /Genus=(.)/g, "article");
  if (!result.article) {
    return result;
  }
  result.article = result.article.map((gender) => {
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
  return result;
}

/**
 * Removes wikitext property from entry (cleanup after extraction)
 *
 * @param {Object} entry - Word entry with wikitext
 * @returns {Object} Entry without wikitext property
 */
function removeWikitext(entry) {
  const { wikitext, ...rest } = entry;
  return rest;
}

/**
 * Extracts all grammatical properties from word entries
 *
 * Applies all extraction functions in sequence to build complete
 * word objects with all available grammatical information.
 *
 * @param {Object[]} words - Array of word entries with wikitext
 * @returns {Object[]} Array of fully extracted word objects
 */
function extractAllProperties(words) {
  return words
    .map((entry) => extractIPA(entry))
    .map((entry) => extractArticle(entry))
    .map((entry) => extractNominativeSingular(entry))
    .map((entry) => extractNominativePlural(entry))
    .map((entry) => extractHilfsverb(entry))
    .map((entry) => extractPartizip(entry))
    .map((entry) => extractPositiv(entry))
    .map((entry) => extractKomparativ(entry))
    .map((entry) => extractSuperlativ(entry))
    .map((entry) => removeWikitext(entry));
}

export {
  extractIPA,
  extractArticle,
  extractNominativeSingular,
  extractNominativePlural,
  extractHilfsverb,
  extractPartizip,
  extractPositiv,
  extractKomparativ,
  extractSuperlativ,
  removeWikitext,
  extractAllProperties,
};
