# Wikiparser

A German Wiktionary parser that extracts grammatical information from German words.

## Description

This tool fetches word entries from the German Wiktionary API and extracts grammatical properties including:
- IPA pronunciation
- Grammatical gender (articles: der/die/das)
- Noun declensions (nominative/genitive/dative/accusative for all genders)
- Verb forms (auxiliary verb, past participle, Präteritum)
- Adjective forms (positive, comparative, superlative)
- Meanings/definitions (Bedeutungen)
- Usage examples (Beispiele)

## Installation

No external dependencies required - uses Node.js built-in features.

```bash
# Clone or download the repository
cd wikiparser

# No npm install needed - pure Node.js
```

## Usage

### Library Usage

Import and use as an ES module:

```javascript
import { parseWord, parseWords } from 'wikiparser';

// Parse a single word
const result = await parseWord('Hund');
console.log(result.article);  // ["der"]
console.log(result.IPA);      // ["hʊnt"]

// Parse multiple words
const { processedWords, rejectedEntries } = await parseWords(['Hund', 'Katze']);
console.log(processedWords);  // Array of parsed word objects
console.log(rejectedEntries); // Words that failed to fetch
```

**TypeScript support:** Type declarations are included (`types.d.ts`).

### CLI Usage

Parse one or more German words by passing them as command-line arguments:

```bash
node src/index.js Hund Katze Baum
```

### Console Output

**Parse a single word:**
```bash
node src/index.js Hund
```

Output:
```javascript
{
  word: 'Hund',
  wortart: [ 'Substantiv' ],
  IPA: [ 'hʊnt' ],
  article: [ 'der' ],
  nominativ_singular: [ 'Hund' ],
  nominativ_plural: [ 'Hunde' ],
  beispiele: [ 'Der Hund bellt.', ... ]
}
```

**Parse multiple words:**
```bash
node src/index.js Hund Katze Baum
```

**Handle non-existent words:**
```bash
node src/index.js Hund InvalidWord Katze
```

The parser will show rejected entries separately:
```
Rejected entries:
  - InvalidWord

Parsed words:
{ word: 'Hund', ... }
{ word: 'Katze', ... }
```

### JSON Output

Use the `--json` flag to output structured JSON instead of console format:

```bash
node src/index.js Hund --json
```

Output:
```json
{
  "results": [
    {
      "word": "Hund",
      "wortart": ["Substantiv"],
      "IPA": ["hʊnt"],
      "article": ["der"],
      "nominativ_singular": ["Hund"],
      "nominativ_plural": ["Hunde"],
      "beispiele": ["Der Hund bellt.", "..."]
    }
  ],
  "rejected": []
}
```

**JSON output is useful for:**
- Piping to other programs: `node src/index.js Hund --json | jq '.results[0].IPA'`
- File output: `node src/index.js Hund --json > output.json`
- REST API integration
- Database storage

## Testing

Run the test suite:

```bash
npm test
```

## License

ISC
