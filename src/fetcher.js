import { baseURL, urlOptions } from "./constants.js";

/**
 * Fetches a single word entry from German Wiktionary
 *
 * Makes an HTTP request to the Wiktionary API to retrieve the complete
 * wikitext markup for a given word. Handles errors gracefully by logging
 * them and returning null for non-existent entries or network failures.
 *
 * @param {string} entry - The German word to fetch (e.g., "Hund", "Katze")
 * @returns {Promise<Object|null>} The parsed API response containing wikitext,
 *                                  or null if the entry doesn't exist or fetch fails
 *
 * @example
 * // Fetch a valid word
 * const data = await fetchEntry("Hund");
 * console.log(data.parse.wikitext["*"]); // Raw wikitext content
 *
 * @example
 * // Handle non-existent word
 * const data = await fetchEntry("NonexistentWord");
 * console.log(data); // null
 */
async function fetchEntry(entry) {
  console.log(`Fetching the entry: ${entry}`);
  const parseURL = baseURL + urlOptions + entry;

  try {
    const response = await fetch(parseURL);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch "${entry}": HTTP ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    if ("error" in data) {
      throw new Error(
        `The entry "${entry}" does not exist in the wiktionary: ${JSON.stringify(data.error)}`
      );
    }
    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/**
 * Fetches multiple word entries from German Wiktionary
 *
 * Processes an array of words by fetching each one individually from the
 * Wiktionary API. Separates successful fetches from failures, returning
 * both parsed entries with their wikitext and a list of terms that could
 * not be retrieved.
 *
 * @param {string[]} terms - Array of German words to fetch (e.g., ["Hund", "Katze"])
 * @returns {Promise<Object>} Object containing two arrays:
 *                            - parsedEntries: Successfully fetched entries with {word, wikitext}
 *                            - rejectedEntries: Terms that failed to fetch
 *
 * @example
 * const terms = ["Hund", "Katze", "NonexistentWord"];
 * const { parsedEntries, rejectedEntries } = await fetchMultipleEntries(terms);
 *
 * console.log(parsedEntries);
 * // [
 * //   { word: "Hund", wikitext: "..." },
 * //   { word: "Katze", wikitext: "..." }
 * // ]
 *
 * console.log(rejectedEntries);
 * // ["NonexistentWord"]
 */
async function fetchMultipleEntries(terms) {
  const rejectedEntries = [];
  const parsedEntries = [];

  for (let term of terms) {
    const data = await fetchEntry(term);
    if (!data) {
      // record the term that doesn't exist / can't be fetched
      rejectedEntries.push(term);
      continue;
    }
    // only entry name and wikitext
    const entry = { word: term, wikitext: data.parse.wikitext["*"] };
    parsedEntries.push(entry);
  }

  return { parsedEntries, rejectedEntries };
}

export { fetchEntry, fetchMultipleEntries };
