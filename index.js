import { baseURL, urlOptions } from "./constants.js";

// const queryTerms = ["schon"];
const queryTerms = [
  "Durchfall",
  "Facharzt",
  "Grippe",
  "Pädiatrie",
  "Verkühlung",
];
const rejectedEntries = [];
const parsedEntries = [];
let individualWords = [];

// Fetches the entry from wiktionary, for example "Hund"
async function fetchEntry(entry) {
  console.log(`Fetching the entry: ${entry}`);
  const parseURL = baseURL + urlOptions + entry;
  let data;
  try {
    const response = await fetch(parseURL);
    if (!response.ok) {
      throw new Error("failed to fetch!");
    }
    data = await response.json();
    if ("error" in data) {
      throw new Error(
        `The entry does not exist in the wiktionary ${data.error}`
      );
    }
    return data;
  } catch (error) {
    console.error(error);
  }
}

// Transforms a single entry into individual words
// with their own wikitext
function getIndividualWords(entry) {
  const word = entry.word;
  const wikitext = entry.wikitext;
  const result = [];
  const regex = /===\s*(.*?)\s*===/g;
  const matches = wikitext.matchAll(regex);
  if (!matches || matches.length === 0) {
    return;
  }
  for (const match of matches) {
    result.push({
      indicator: match[1],
      start: match.index,
      end: match.index + match[0].length,
    });
  }

  for (let i = 0; i < result.length - 1; i++) {
    const tempEnd = result[i].end; // new
    result[i].end = result[i + 1].start - 1; // Set end to the next start - 1
    result[i].start = tempEnd; // new
  }
  // Add the value of the last end to the length of the text
  result[result.length - 1].end = wikitext.length;

  let final = result.map((item) => {
    return {
      word: word,
      wortart: parseWortart(item.indicator),
      wikitext: wikitext.slice(item.start, item.end).trim(),
    };
  });
  // return final;
  return final.filter((item) => item.wortart.length > 0);
}

function parseWortart(indicator) {
  const regex = /{{[ ]*Wortart[ ]*\|[ ]*([\S ]+?)[ ]*\|[ ]*Deutsch[ ]*}}/g;
  const matches = indicator.matchAll(regex);
  if (!matches || matches.length === 0) {
    return;
  }
  return [...matches].map((item) => item[1]);
}

async function entriesToWordsAndRejects() {
  let data;
  for (let term of queryTerms) {
    data = await fetchEntry(term);
    if (!data) {
      // record the term that doesn't exist / can't be fetched
      rejectedEntries.push(term);
      continue;
    }
    // only entry name and wikitext
    const entry = { word: term, wikitext: data.parse.wikitext["*"] };
    parsedEntries.push(entry);
  }

  if (rejectedEntries.length > 0) {
    console.log("\nrejected entries:");
    rejectedEntries.forEach((word) => console.log(word));
  }

  if (parsedEntries.length > 0) {
    for (const entry of parsedEntries) {
      const obj = getIndividualWords(entry);
      individualWords.push(...obj);
    }
  }
}

function applyRegexForProperty(entry, regex, fieldName) {
  const result = entry.wikitext.matchAll(regex);
  if (result == undefined) {
    return entry;
  }
  const parsingRes = [...result].map((item) => item[1]);
  if (parsingRes.length === 0) {
    return entry;
  }
  return Object.assign({}, entry, { [fieldName]: parsingRes });
}

function getIPA(entry) {
  return applyRegexForProperty(
    entry,
    /{{[ ]*Lautschrift[ ]*\|(.*?)[ ]*}}/g,
    "IPA"
  );
}

function getNominativePlural(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Plural[ ]*\d*=([\S]+?)\n/g,
    "nominativ_plural"
  );
}

function getNominativeSingular(entry) {
  return applyRegexForProperty(
    entry,
    /Nominativ Singular[ ]*\d*=([\S]+?)\n/g,
    "nominativ_singular"
  );
}

function getHilfsverb(entry) {
  return applyRegexForProperty(
    entry,
    /Hilfsverb[ ]*[\*]*=([\S]+?)\n/g,
    "hilfsverb"
  );
}

function getPartizip(entry) {
  return applyRegexForProperty(
    entry,
    /Partizip II[ ]*\**=([\S]+?)\n/g,
    "partizip"
  );
}

function getPositiv(entry) {
  return applyRegexForProperty(entry, /Positiv[ ]*=(\S+?)\n/g, "positiv");
}

function getKomparativ(entry) {
  return applyRegexForProperty(entry, /Komparativ[ ]*=(\S+?)\n/g, "komparativ");
}

function getSuperlativ(entry) {
  return applyRegexForProperty(entry, /Superlativ[ ]*=(\S+?)\n/g, "superlativ");
}

function getArticle(entry) {
  const result = applyRegexForProperty(entry, /Genus=(.)/g, "article");
  if (!result.article) {
    return result;
  }
  result.article = result.article.map((gender) => {
    switch (gender) {
      case "m":
        return "der";
      case "f":
        return "die";
      case "n":
        return "das";
      default:
        return gender; // In case of unexpected values
    }
  });
  return result;
}

function removeWikitext(entry) {
  delete entry["wikitext"];
  return entry;
}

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

// Main
async function run() {
  await entriesToWordsAndRejects();

  // parsing individual words
  individualWords = individualWords
    .map((entry) => getIPA(entry))
    .map((entry) => getArticle(entry))
    .map((entry) => getNominativeSingular(entry))
    .map((entry) => getNominativePlural(entry))
    .map((entry) => getHilfsverb(entry))
    .map((entry) => getPartizip(entry))
    .map((entry) => getPositiv(entry))
    .map((entry) => getKomparativ(entry))
    .map((entry) => getSuperlativ(entry))
    .map((entry) => removeWikitext(entry));
  individualWords.forEach((a) => console.log(a));
  // let substantives = keepIfWortartTypePresent(individualWords, "Substantiv");
  // substantives = removeIfWortartTypePresent(substantives, "Nachname");
  // console.log(substantives);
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