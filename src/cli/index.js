/**
 * CLI entry point
 */

import { parseArgs } from "./args.js";
import { displayResults, outputJSON } from "./output.js";
import { parseWords } from "../core.js";

/**
 * Main CLI application entry point
 *
 * Handles CLI-specific concerns like argument parsing, output formatting,
 * error handling, and process exit codes. Uses the core parseWords function
 * for the actual parsing logic.
 *
 * @async
 * @param {string[]} words - Array of German words to parse
 * @param {boolean} [jsonOutput=false] - If true, outputs JSON instead of console format
 * @returns {Promise<void>} Resolves when all processing and display is complete
 *
 * @example
 * // Run with specific words (console output)
 * await run(["Hund", "Katze", "Baum"], false);
 *
 * @example
 * // Run with JSON output
 * await run(["Hund"], true);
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

  try {
    // Use core parser logic
    const { processedWords, rejectedEntries } = await parseWords(words);

    // Output results in appropriate format
    if (jsonOutput) {
      outputJSON(rejectedEntries, processedWords);
    } else {
      displayResults(rejectedEntries, processedWords);
    }
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

// Parse command-line arguments and run
const cliArgs = process.argv.slice(2);
const { words, jsonOutput } = parseArgs(cliArgs);
run(words, jsonOutput);
