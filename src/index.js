import { fetchMultipleEntries } from "./fetcher.js";
import { splitEntriesByWordType } from "./parser.js";
import { extractAllProperties } from "./extractors.js";

/**
 * List of German medical terms to fetch and parse from Wiktionary
 *
 * This is the default query list used when running the application.
 * It contains common medical vocabulary in German.
 *
 * @constant {string[]}
 */
const queryTerms = [
  "Durchfall",
  "Facharzt",
  "Grippe",
  "Pädiatrie",
  "Verkühlung",
];

/**
 * Displays processing results to the console
 *
 * Outputs two sections: rejected entries (words that couldn't be fetched)
 * and successfully processed words with their complete grammatical information.
 * Provides clear feedback about which terms were successfully parsed and which failed.
 *
 * @param {string[]} rejectedEntries - Array of word terms that failed to fetch
 * @param {Object[]} processedWords - Array of fully processed word objects with
 *                                    all grammatical properties extracted
 *
 * @example
 * const rejected = ["NonexistentWord"];
 * const processed = [
 *   { word: "Hund", wortart: ["Substantiv"], article: ["der"], IPA: ["hʊnt"] }
 * ];
 * displayResults(rejected, processed);
 * // Outputs:
 * // Rejected entries:
 * //   - NonexistentWord
 * //
 * // Parsed words:
 * // { word: "Hund", wortart: ["Substantiv"], article: ["der"], IPA: ["hʊnt"] }
 */
function displayResults(rejectedEntries, processedWords) {
  if (rejectedEntries.length > 0) {
    console.log("\nRejected entries:");
    rejectedEntries.forEach((word) => console.log(`  - ${word}`));
  }

  if (processedWords.length > 0) {
    console.log("\nParsed words:");
    processedWords.forEach((word) => console.log(word));
  }
}

/**
 * Main application entry point
 *
 * Orchestrates the complete German Wiktionary parsing pipeline:
 * 1. Fetches multiple word entries from the Wiktionary API
 * 2. Splits entries by word type (handling words with multiple grammatical roles)
 * 3. Extracts all grammatical properties (IPA, articles, declensions, etc.)
 * 4. Displays the results to the console
 *
 * This function processes the hardcoded queryTerms list and handles the entire
 * data flow from fetching to output.
 *
 * @async
 * @returns {Promise<void>} Resolves when all processing and display is complete
 *
 * @example
 * // Run the application
 * run();
 * // Fetches words, parses them, and displays results to console
 */
async function run() {
  // Fetch data from Wiktionary
  const { parsedEntries, rejectedEntries } = await fetchMultipleEntries(queryTerms);

  // Extract individual words from entries
  const individualWords = splitEntriesByWordType(parsedEntries);

  // Parse all grammatical properties
  const processedWords = extractAllProperties(individualWords);

  // Display results
  displayResults(rejectedEntries, processedWords);
}
run();