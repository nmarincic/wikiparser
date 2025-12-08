/**
 * Helper functions for extracting properties from wikitext
 */

/**
 * Applies a regex pattern to extract a property from entry wikitext
 *
 * This is a helper function used by all extractor functions to apply regex patterns
 * and immutably add extracted properties to entry objects.
 *
 * @param {Object} entry - Word entry object
 * @param {RegExp} regex - Regular expression to match the property
 * @param {string} fieldName - Name of the property to add to the entry object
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
  // Filter out undefined capture groups and empty strings
  const parsingRes = [...result]
    .map((item) => item[1])
    .filter((val) => val !== undefined && val.trim() !== "");
  if (parsingRes.length === 0) {
    return entry;
  }
  return Object.assign({}, entry, { [fieldName]: parsingRes });
}

/**
 * Removes wikitext property from entry (cleanup after extraction)
 *
 * Creates a new object with all properties except the raw wikitext markup.
 * This is used as a final cleanup step after all grammatical properties
 * have been extracted, reducing the output size and complexity.
 *
 * @param {Object} entry - Word entry object with wikitext property
 * @returns {Object} New entry object without the wikitext property
 *
 * @example
 * const entry = { word: "Hund", wikitext: "...", IPA: ["hʊnt"] };
 * const result = removeWikitext(entry);
 * // Returns: { word: "Hund", IPA: ["hʊnt"] }
 */
function removeWikitext(entry) {
  const { wikitext, ...rest } = entry;
  return rest;
}

export { applyRegexForProperty, removeWikitext };
