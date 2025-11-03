/**
 * Base URL for the German Wiktionary API
 *
 * This is the root domain used for all API requests to retrieve
 * word definitions and grammatical information from German Wiktionary.
 *
 * @constant {string}
 */
const baseURL = "https://de.wiktionary.org";

/**
 * URL query parameters for the Wiktionary API parse action
 *
 * Configures the API to:
 * - action=parse: Use the parse API endpoint
 * - format=json: Return results in JSON format
 * - prop=wikitext: Retrieve the raw wikitext markup
 * - disabletoc=: Disable table of contents generation
 * - page=: Placeholder for the word/page name to fetch
 *
 * @constant {string}
 */
const urlOptions =
  "/w/api.php?action=parse&format=json&prop=wikitext&disabletoc=&page=";

/**
 * Maximum number of concurrent API requests
 *
 * Limits parallel requests to avoid overwhelming the Wiktionary API
 * or triggering rate limits.
 *
 * @constant {number}
 */
const MAX_CONCURRENT_REQUESTS = 5;

/**
 * Delay between batches of requests in milliseconds
 *
 * Adds a pause between batches to respect API rate limits and
 * avoid being throttled or blocked.
 *
 * @constant {number}
 */
const BATCH_DELAY_MS = 200;

export { baseURL, urlOptions, MAX_CONCURRENT_REQUESTS, BATCH_DELAY_MS };
