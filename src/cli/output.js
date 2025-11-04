/**
 * CLI output formatting functions
 */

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

export { displayResults, outputJSON };
