import {
  baseURL,
  urlOptions,
  MAX_CONCURRENT_REQUESTS,
  BATCH_DELAY_MS,
} from "./constants.js";

/**
 * Delays execution for a specified amount of time
 *
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>} Promise that resolves after the delay
 *
 * @example
 * await delay(1000); // Wait 1 second
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetches a single word entry from German Wiktionary
 *
 * Makes an HTTP request to the Wiktionary API to retrieve the complete
 * wikitext markup for a given word. Handles errors gracefully by logging
 * them and returning null for non-existent entries or network failures.
 *
 * @param {string} entry - The German word to fetch (e.g., "Hund", "Katze")
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.silent=false] - If true, suppresses progress logging
 * @param {number} [options.timeout=10000] - Request timeout in milliseconds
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
async function fetchEntry(entry, options = {}) {
  const { silent = false, timeout = 10000 } = options;

  if (!silent) {
    console.log(`Fetching the entry: ${entry}`);
  }

  const parseURL = baseURL + urlOptions + entry;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(parseURL, { signal: controller.signal });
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
    if (error.name === "AbortError") {
      console.error(`Timeout fetching "${entry}" after ${timeout}ms`);
    } else {
      console.error(error);
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetches multiple word entries from German Wiktionary in parallel with rate limiting
 *
 * Processes words in batches to fetch them concurrently while respecting
 * rate limits. Uses Promise.allSettled() to fetch multiple words at once,
 * significantly improving performance over sequential requests.
 *
 * Rate limiting strategy:
 * - Processes MAX_CONCURRENT_REQUESTS words at a time
 * - Adds BATCH_DELAY_MS delay between batches
 * - Prevents overwhelming the API or triggering rate limits
 *
 * @param {string[]} terms - Array of German words to fetch (e.g., ["Hund", "Katze"])
 * @param {Object} [options] - Optional configuration
 * @param {boolean} [options.silent=false] - If true, suppresses progress logging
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
async function fetchMultipleEntries(terms, options = {}) {
  const rejectedEntries = [];
  const parsedEntries = [];

  // Process terms in batches for rate limiting
  for (let i = 0; i < terms.length; i += MAX_CONCURRENT_REQUESTS) {
    const batch = terms.slice(i, i + MAX_CONCURRENT_REQUESTS);

    // Fetch all terms in this batch concurrently
    const results = await Promise.allSettled(
      batch.map((term) => fetchEntry(term, options))
    );

    // Process results
    results.forEach((result, index) => {
      const term = batch[index];

      if (result.status === "fulfilled" && result.value?.parse?.wikitext?.["*"]) {
        // Successfully fetched
        const entry = {
          word: term,
          wikitext: result.value.parse.wikitext["*"],
        };
        parsedEntries.push(entry);
      } else {
        // Failed to fetch, returned null, or unexpected response structure
        rejectedEntries.push(term);
      }
    });

    // Add delay between batches (except after the last batch)
    if (i + MAX_CONCURRENT_REQUESTS < terms.length) {
      await delay(BATCH_DELAY_MS);
    }
  }

  return { parsedEntries, rejectedEntries };
}

export { fetchEntry, fetchMultipleEntries };
