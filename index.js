import { fetchMultipleEntries } from "./fetcher.js";
import { splitEntriesByWordType } from "./parser.js";
import { extractAllProperties } from "./extractors.js";

// const queryTerms = ["schon"];
const queryTerms = [
  "Durchfall",
  "Facharzt",
  "Grippe",
  "Pädiatrie",
  "Verkühlung",
];

function keepIfWortartTypePresent(words, type) {
  return words.filter((item) =>
    item.wortart.some((subitem) => subitem.includes(type))
  );
}

function removeIfWortartTypePresent(words, type) {
  return words.filter((item) =>
    item.wortart.some((subitem) => !subitem.includes(type))
  );
}
function keepIfWortartTypeUnique(words, type) {
  return words.filter((item) =>
    item.wortart.every((subitem) => subitem.includes(type))
  );
}

function formatSubstantive(word) {
  return `${word.article} ${word.nominativ_singular};die ${word.nominativ_plural}`;
}

function formatVerb(word) {
  return `${word.word};${word.hilfsverb} ${word.partizip};`;
}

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

// Main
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

function printSub(word) {
  const requiredProps = [
    'word', 'wortart', 'IPA', 'article', 'nominativ_singular', 'nominativ_plural'
  ];

  if (!requiredProps.every(prop => word.hasOwnProperty(prop))) {
    console.log("Missing required properties:", requiredProps.filter(prop => !word.hasOwnProperty(prop)));
    return;
  }

  const { nominativ_singular, article, IPA } = word;
  const imageTag = `<img src="${article} ${nominativ_singular}.jpg">`;
  const soundTag = `[sound:${article} ${nominativ_singular}.mp3]`;

  console.log(`${nominativ_singular};${article};;${IPA};${imageTag};${soundTag};Substantiv;;;;German`);
}