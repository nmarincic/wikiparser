import { writeFile } from "node:fs/promises";
import { fetchEntry } from "../src/fetcher.js";
import { splitEntryByWordType } from "../src/wikitext-splitter.js";

/**
 * Development utility to fetch and save wikitext for experimentation
 *
 * Usage: node dev/fetch-wikitext.js <word>
 * Example: node dev/fetch-wikitext.js Hund
 *
 * This will create files like:
 * - dev/Hund-Substantiv.txt
 * - dev/Hund-Nachname.txt
 *
 * You can then copy sections to regex101 for testing extraction patterns.
 */

async function fetchAndSaveWikitext(word) {
  if (!word) {
    console.error("Error: No word provided");
    console.log("Usage: node dev/fetch-wikitext.js <word>");
    console.log("Example: node dev/fetch-wikitext.js Hund");
    process.exit(1);
  }

  console.log(`Fetching wikitext for: ${word}\n`);

  // Fetch the entry
  const data = await fetchEntry(word);
  if (!data) {
    console.error(`Failed to fetch "${word}"`);
    process.exit(1);
  }

  // Parse into word types
  const entry = {
    word: word,
    wikitext: data.parse.wikitext["*"],
  };

  const wordTypes = splitEntryByWordType(entry);
  if (!wordTypes || wordTypes.length === 0) {
    console.error(`No word types found for "${word}"`);
    process.exit(1);
  }

  // Save each word type to a separate file
  console.log(`Found ${wordTypes.length} word type(s):\n`);

  for (const wordType of wordTypes) {
    const wortartString = wordType.wortart.join("-");
    const filename = `dev/${word}-${wortartString}.txt`;

    await writeFile(filename, wordType.wikitext, "utf-8");
    console.log(`✓ Saved: ${filename}`);
    console.log(`  Word type: ${wortartString}`);
    console.log(`  Size: ${wordType.wikitext.length} characters\n`);
  }

  console.log("Done! You can now copy sections to regex101 for experimentation.");
}

// Get word from command-line arguments
const word = process.argv[2];
fetchAndSaveWikitext(word);
