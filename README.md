# Wikiparser

A German Wiktionary parser that extracts grammatical information from German words.

## Description

This tool fetches word entries from the German Wiktionary API and extracts grammatical properties including:
- IPA pronunciation
- Grammatical gender (articles: der/die/das)
- Noun declensions (nominative singular/plural)
- Verb forms (auxiliary verb, past participle)
- Adjective forms (positive, comparative, superlative)

## Installation

No external dependencies required - uses Node.js built-in features.

```bash
# Clone or download the repository
cd wikiparser

# No npm install needed - pure Node.js
```

## Usage

### Basic Usage

Parse one or more German words by passing them as command-line arguments:

```bash
node src/index.js Hund Katze Baum
```

### Examples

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
  nominativ_plural: [ 'Hunde' ]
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

## Testing

Run the test suite:

```bash
npm test
```

## Project Structure

```
wikiparser/
├── src/
│   ├── index.js       # Main entry point & CLI argument handling
│   ├── fetcher.js     # Wiktionary API communication
│   ├── parser.js      # Wikitext structure parsing
│   ├── extractors.js  # Grammatical property extraction
│   └── constants.js   # API configuration
├── test/
│   └── fetcher.test.js
├── package.json
└── README.md
```

## How It Works

1. **Fetch**: Retrieves raw wikitext from German Wiktionary API
2. **Parse**: Splits entries by word type (nouns, verbs, adjectives, etc.)
3. **Extract**: Extracts grammatical properties using regex patterns
4. **Display**: Outputs structured data to console

## API Design

This CLI application is designed to mimic REST API patterns:

**CLI Pattern:**
```bash
node src/index.js Hund Katze
```

**Future REST API Equivalent:**
```
GET /api/parse?words=Hund,Katze
```

The input-based design makes it easy to convert to a REST API, MCP server, or other service architecture.

## Word Types Supported

- **Substantiv** (Nouns): Gender, singular/plural forms
- **Verb** (Verbs): Auxiliary verb, past participle
- **Adjektiv** (Adjectives): Positive, comparative, superlative forms
- **Eigenname** (Proper nouns)
- **Nachname** (Surnames)

## License

ISC
