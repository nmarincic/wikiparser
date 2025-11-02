import { baseURL, urlOptions } from "./constants.js";

// Fetches the entry from wiktionary, for example "Hund"
async function fetchEntry(entry) {
  console.log(`Fetching the entry: ${entry}`);
  const parseURL = baseURL + urlOptions + entry;

  try {
    const response = await fetch(parseURL);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch "${entry}": HTTP ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    if ("error" in data) {
      throw new Error(
        `The entry "${entry}" does not exist in the wiktionary: ${JSON.stringify(data.error)}`
      );
    }
    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// Fetches multiple entries from wiktionary
async function fetchMultipleEntries(terms) {
  const rejectedEntries = [];
  const parsedEntries = [];

  for (let term of terms) {
    const data = await fetchEntry(term);
    if (!data) {
      // record the term that doesn't exist / can't be fetched
      rejectedEntries.push(term);
      continue;
    }
    // only entry name and wikitext
    const entry = { word: term, wikitext: data.parse.wikitext["*"] };
    parsedEntries.push(entry);
  }

  return { parsedEntries, rejectedEntries };
}

export { fetchEntry, fetchMultipleEntries };
