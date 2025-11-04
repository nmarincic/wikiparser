/**
 * Main CLI entry point
 *
 * Executes the wikiparser CLI application. Parses command-line arguments
 * and runs the parser with the provided words.
 */

import { parseArgs } from "./cli/args.js";
import { run } from "./cli/index.js";

// Parse command-line arguments and run
const cliArgs = process.argv.slice(2);
const { words, jsonOutput } = parseArgs(cliArgs);
run(words, jsonOutput);
