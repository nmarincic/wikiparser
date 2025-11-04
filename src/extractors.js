/**
 * Applies a regex pattern to extract a property from wikitext
 *
 * Generic helper function that searches wikitext using a regex and adds
 * the matched values as a new property on the entry object. This is the
 * foundation for all specific extraction functions, providing a consistent
 * way to parse Wiktionary template parameters.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @param {RegExp} regex - Regular expression to match template parameters
 * @param {string} fieldName - Property name to add to the entry object
 * @returns {Object} New entry object with the extracted property added (if found)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "Genus=m\n" };
 * const result = applyRegexForProperty(entry, /Genus=(.)/g, "gender");
 * // Returns: { word: "Hund", wikitext: "Genus=m\n", gender: ["m"] }
 */
function applyRegexForProperty(entry, regex, fieldName) {
  // Guard against missing or invalid wikitext
  if (!entry?.wikitext) {
    return entry;
  }

  const result = entry.wikitext.matchAll(regex);
  // Note: matchAll returns an iterator, not undefined, so checking result.length won't work
  const parsingRes = [...result].map((item) => item[1]);
  if (parsingRes.length === 0) {
    return entry;
  }
  return Object.assign({}, entry, { [fieldName]: parsingRes });
}

/**
 * Extracts IPA pronunciation from wikitext
 *
 * Parses the Lautschrift (phonetic transcription) template to extract
 * International Phonetic Alphabet (IPA) pronunciation notation.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with IPA property added (array of IPA strings)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "{{Lautschrift|hʊnt}}" };
 * const result = extractIPA(entry);
 * // Returns: { word: "Hund", wikitext: "...", IPA: ["hʊnt"] }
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
 * Parses German noun declension tables to extract the nominative plural
 * form. This is the standard plural form used as the subject of a sentence.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with nominativ_plural property added (array of plural forms)
 *
 * @example
 * const entry = { word: "Hund", wikitext: "Nominativ Plural=Hunde\n" };
 * const result = extractNominativePlural(entry);
 * // Returns: { word: "Hund", wikitext: "...", nominativ_plural: ["Hunde"] }
 */
function extractNominativePlural(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Plural[ ]*\d*=([\S]+?)\n/g,
    "nominativ_plural"
  );
}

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
 * const entry = { word: "Hunde", wikitext: "Nominativ Singular=Hund\n" };
 * const result = extractNominativeSingular(entry);
 * // Returns: { word: "Hunde", wikitext: "...", nominativ_singular: ["Hund"] }
 */
function extractNominativeSingular(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular[ ]*\d*=([\S]+?)\n/g,
    "nominativ_singular"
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

/**
 * Extracts auxiliary verb (Hilfsverb) for verbs
 *
 * Parses German verb conjugation tables to identify which auxiliary verb
 * (haben or sein) is used to form the perfect tenses. This is essential
 * for correctly conjugating German verbs in compound tenses.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with hilfsverb property added (typically ["haben"] or ["sein"])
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
 * Extracts past participle (Partizip II) for verbs
 *
 * Parses German verb conjugation tables to extract the Partizip II form,
 * which is used to form perfect tenses and passive constructions in German.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with partizip_2 property added (array of participle forms)
 *
 * @example
 * const entry = { word: "laufen", wikitext: "Partizip II=gelaufen\n" };
 * const result = extractPartizip(entry);
 * // Returns: { word: "laufen", wikitext: "...", partizip_2: ["gelaufen"] }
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
 * Parses German adjective declension tables to extract the basic positive
 * form (Positiv), which is the base form before comparison (e.g., "schnell").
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
  return applyRegexForProperty(entry, /Positiv[ ]*=(\S+?)\n/g, "positiv");
}

/**
 * Extracts comparative form of adjectives
 *
 * Parses German adjective declension tables to extract the comparative
 * form (Komparativ), used for comparing two things (e.g., "schneller").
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
  return applyRegexForProperty(entry, /Komparativ[ ]*=(\S+?)\n/g, "komparativ");
}

/**
 * Extracts superlative form of adjectives
 *
 * Parses German adjective declension tables to extract the superlative
 * form (Superlativ), used for the highest degree of comparison (e.g., "am schnellsten").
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
  return applyRegexForProperty(entry, /Superlativ[ ]*=(\S+?)\n/g, "superlativ");
}

/**
 * Extracts and converts article (grammatical gender) to der/die/das
 *
 * Parses the Genus (grammatical gender) from wikitext and converts the
 * abbreviated forms (m/f/n) to their corresponding German definite articles
 * (der/die/das). This is essential for learning proper noun usage in German.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup
 * @returns {Object} Entry with article property added (array containing "der", "die", or "das")
 *
 * @example
 * const entry = { word: "Hund", wikitext: "Genus=m\n" };
 * const result = extractArticle(entry);
 * // Returns: { word: "Hund", wikitext: "...", article: ["der"] }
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
 * Removes wikitext property from entry (cleanup after extraction)
 *
 * Creates a new object with all properties except the raw wikitext markup.
 * This is used as a final cleanup step after all grammatical properties
 * have been extracted, reducing the output size and complexity.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @param {string} entry.wikitext - The raw Wiktionary wikitext markup to remove
 * @returns {Object} New entry object without the wikitext property
 *
 * @example
 * const entry = { word: "Hund", wikitext: "...", article: ["der"] };
 * const result = removeWikitext(entry);
 * // Returns: { word: "Hund", article: ["der"] }
 */
function removeWikitext(entry) {
  const { wikitext, ...rest } = entry;
  return rest;
}

/**
 * Extracts all grammatical properties from word entries
 *
 * Applies all extraction functions in sequence to build complete word objects
 * with all available grammatical information. This is the main orchestration
 * function that processes each word through the full extraction pipeline,
 * extracting IPA, articles, noun forms, verb forms, and adjective forms.
 *
 * @param {Object[]} words - Array of word entry objects with wikitext property
 * @param {string} words[].word - The German word
 * @param {string[]} words[].wortart - Array of word types (Substantiv, Verb, etc.)
 * @param {string} words[].wikitext - The raw Wiktionary wikitext markup
 * @returns {Object[]} Array of fully extracted word objects with all grammatical
 *                     properties and wikitext removed
 *
 * @example
 * const words = [
 *   { word: "Hund", wortart: ["Substantiv"], wikitext: "..." },
 *   { word: "laufen", wortart: ["Verb"], wikitext: "..." }
 * ];
 * const extracted = extractAllProperties(words);
 * // Returns array with complete grammatical information:
 * // [
 * //   { word: "Hund", wortart: ["Substantiv"], article: ["der"], IPA: [...], ... },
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
    .map((entry) => extractBeispiele(entry))
    .map((entry) => removeWikitext(entry));
}

export {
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
  extractBeispiele,
  removeWikitext,
  extractAllProperties,
};
