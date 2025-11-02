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

export { fetchEntry };
