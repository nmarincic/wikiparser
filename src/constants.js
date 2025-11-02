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

export { baseURL, urlOptions };
