import { fetchMultipleEntries } from "./fetcher.js";
import { splitEntriesByWordType } from "./parser.js";
import { extractAllProperties } from "./extractors.js";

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
 * 1. Accepts words from command-line arguments
 * 2. Fetches multiple word entries from the Wiktionary API
 * 3. Splits entries by word type (handling words with multiple grammatical roles)
 * 4. Extracts all grammatical properties (IPA, articles, declensions, etc.)
 * 5. Displays the results to the console
 *
 * This mimics a REST API pattern where words are provided as input parameters
 * rather than being hard-coded.
 *
 * @async
 * @param {string[]} words - Array of German words to parse
 * @returns {Promise<void>} Resolves when all processing and display is complete
 *
 * @example
 * // Run with specific words
 * run(["Hund", "Katze", "Baum"]);
 */
async function run(words) {
  // Validate input
  if (!words || words.length === 0) {
    console.error("Error: No words provided to parse");
    console.log("Usage: node src/index.js <word1> <word2> ...");
    console.log("Example: node src/index.js Hund Katze Baum");
    process.exit(1);
  }

  // Fetch data from Wiktionary
  const { parsedEntries, rejectedEntries } = await fetchMultipleEntries(words);

  // Extract individual words from entries
  const individualWords = splitEntriesByWordType(parsedEntries);

  // Parse all grammatical properties
  const processedWords = extractAllProperties(individualWords);

  // Display results
  displayResults(rejectedEntries, processedWords);
}

// Get words from command-line arguments (mimics REST API request parameters)
// process.argv[0] is 'node', process.argv[1] is 'src/index.js'
// process.argv.slice(2) gets all arguments after the script name
const cliArgs = process.argv.slice(2);

// Run with CLI args
run(cliArgs);
