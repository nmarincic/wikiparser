/**
 * CLI argument parsing
 */

/**
 * Parses command-line arguments to extract words and flags
 *
 * Processes the CLI arguments to separate word terms from option flags.
 * Currently supports the --json flag for JSON output mode.
 *
 * @param {string[]} cliArgs - Raw command-line arguments (process.argv.slice(2))
 * @returns {Object} Parsed arguments with words array and jsonOutput boolean
 *
 * @example
 * const args = parseArgs(["Hund", "Katze", "--json"]);
 * // Returns: { words: ["Hund", "Katze"], jsonOutput: true }
 */
function parseArgs(cliArgs) {
  const jsonOutput = cliArgs.includes("--json");
  const words = cliArgs.filter((arg) => arg !== "--json");

  return { words, jsonOutput };
}

export { parseArgs };
