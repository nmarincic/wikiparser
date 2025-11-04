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
 * Outputs processing results as JSON
 *
 * Generates a JSON object with two properties: results (successfully processed words)
 * and rejected (words that failed to fetch). This format is suitable for:
 * - Piping to other programs (e.g., jq for filtering)
 * - REST API integration
 * - Database storage
 * - File output redirection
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
 * outputJSON(rejected, processed);
 * // Outputs:
 * // {
 * //   "results": [
 * //     { "word": "Hund", "wortart": ["Substantiv"], "article": ["der"], "IPA": ["hʊnt"] }
 * //   ],
 * //   "rejected": ["NonexistentWord"]
 * // }
 */
function outputJSON(rejectedEntries, processedWords) {
  const output = {
    results: processedWords,
    rejected: rejectedEntries,
  };
  console.log(JSON.stringify(output, null, 2));
}

/**
 * Main application entry point
 *
 * Orchestrates the complete German Wiktionary parsing pipeline:
 * 1. Accepts words and flags from command-line arguments
 * 2. Fetches multiple word entries from the Wiktionary API
 * 3. Splits entries by word type (handling words with multiple grammatical roles)
 * 4. Extracts all grammatical properties (IPA, articles, declensions, etc.)
 * 5. Outputs results (console or JSON format based on --json flag)
 *
 * This mimics a REST API pattern where words are provided as input parameters
 * rather than being hard-coded.
 *
 * @async
 * @param {string[]} words - Array of German words to parse
 * @param {boolean} [jsonOutput=false] - If true, outputs JSON instead of console format
 * @returns {Promise<void>} Resolves when all processing and display is complete
 *
 * @example
 * // Run with specific words (console output)
 * run(["Hund", "Katze", "Baum"], false);
 *
 * @example
 * // Run with JSON output
 * run(["Hund"], true);
 */
async function run(words, jsonOutput = false) {
  // Validate input
  if (!words || words.length === 0) {
    console.error("Error: No words provided to parse");
    console.log("Usage: node src/index.js <word1> <word2> ...");
    console.log("       node src/index.js <word1> <word2> ... --json");
    console.log("Example: node src/index.js Hund Katze Baum");
    console.log("Example: node src/index.js Hund --json");
    process.exit(1);
  }

  // Fetch data from Wiktionary
  const { parsedEntries, rejectedEntries } = await fetchMultipleEntries(words);

  // Extract individual words from entries
  const individualWords = splitEntriesByWordType(parsedEntries);

  // Parse all grammatical properties
  const processedWords = extractAllProperties(individualWords);

  // Output results in appropriate format
  if (jsonOutput) {
    outputJSON(rejectedEntries, processedWords);
  } else {
    displayResults(rejectedEntries, processedWords);
  }
}

// Parse command-line arguments
// process.argv[0] is 'node', process.argv[1] is 'src/index.js'
// process.argv.slice(2) gets all arguments after the script name
const cliArgs = process.argv.slice(2);

// Separate words from flags
const jsonOutput = cliArgs.includes("--json");
const words = cliArgs.filter((arg) => arg !== "--json");

// Run with parsed arguments
run(words, jsonOutput);
