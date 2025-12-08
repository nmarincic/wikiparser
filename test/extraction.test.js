import { test, describe } from "node:test";
import assert from "node:assert";
import { parseWord } from "../src/core.js";

/**
 * Extraction tests - verify parser correctly extracts grammatical information
 *
 * These tests fetch real data from Wiktionary and verify that the parser
 * extracts the expected fields. Expected values are determined by manual
 * analysis of the wikitext structure.
 *
 * Note: These tests require network access and may be slower than unit tests.
 */

describe("Noun extraction", async () => {
  test("Hund - masculine noun with full declension", async () => {
    const results = await parseWord("Hund", { silent: true });

    assert.ok(results, "Should return results for 'Hund'");

    // Find the main Substantiv entry (not Eigenname or Nachname)
    const noun = results.find(
      (r) => r.wortart.includes("Substantiv") && r.wortart.length === 1
    );
    assert.ok(noun, "Should have a Substantiv entry");

    // IPA pronunciation
    assert.ok(noun.IPA, "Should have IPA");
    assert.ok(noun.IPA.includes("hʊnt"), "IPA should contain 'hʊnt'");

    // Article (from Genus=m)
    assert.deepStrictEqual(noun.article, ["der"], "Article should be 'der'");

    // Nominative forms
    assert.deepStrictEqual(
      noun.nominativ_singular,
      ["Hund"],
      "Nominativ singular should be 'Hund'"
    );
    assert.deepStrictEqual(
      noun.nominativ_plural,
      ["Hunde"],
      "Nominativ plural should be 'Hunde'"
    );

    // Plural forms
    assert.deepStrictEqual(
      noun.genitiv_plural,
      ["Hunde"],
      "Genitiv plural should be 'Hunde'"
    );
    assert.deepStrictEqual(
      noun.dativ_plural,
      ["Hunden"],
      "Dativ plural should be 'Hunden'"
    );
    assert.deepStrictEqual(
      noun.akkusativ_plural,
      ["Hunde"],
      "Akkusativ plural should be 'Hunde'"
    );

    // Meanings and examples should exist
    assert.ok(noun.bedeutungen, "Should have meanings");
    assert.ok(noun.bedeutungen.length >= 3, "Should have multiple meanings");
    assert.ok(noun.beispiele, "Should have examples");
    assert.ok(noun.beispiele.length >= 3, "Should have multiple examples");
  });

  test("Katze - feminine noun", async () => {
    const results = await parseWord("Katze", { silent: true });
    assert.ok(results, "Should return results for 'Katze'");

    const noun = results.find((r) => r.wortart.includes("Substantiv"));
    assert.ok(noun, "Should have a Substantiv entry");

    // Article (from Genus=f)
    assert.deepStrictEqual(noun.article, ["die"], "Article should be 'die'");

    // IPA
    assert.ok(noun.IPA, "Should have IPA");
    assert.ok(
      noun.IPA.some((ipa) => ipa.includes("kat")),
      "IPA should contain 'kat'"
    );
  });

  test("Haus - neuter noun", async () => {
    const results = await parseWord("Haus", { silent: true });
    assert.ok(results, "Should return results for 'Haus'");

    const noun = results.find((r) => r.wortart.includes("Substantiv"));
    assert.ok(noun, "Should have a Substantiv entry");

    // Article (from Genus=n)
    assert.deepStrictEqual(noun.article, ["das"], "Article should be 'das'");
  });
});

describe("Verb extraction", async () => {
  test("laufen - irregular verb with sein/haben", async () => {
    const results = await parseWord("laufen", { silent: true });
    assert.ok(results, "Should return results for 'laufen'");

    const verb = results.find((r) => r.wortart.includes("Verb"));
    assert.ok(verb, "Should have a Verb entry");

    // IPA
    assert.ok(verb.IPA, "Should have IPA");
    assert.ok(verb.IPA.length >= 1, "Should have at least one IPA");

    // Verb forms
    assert.deepStrictEqual(
      verb.praeteritum,
      ["lief"],
      "Präteritum should be 'lief'"
    );
    assert.deepStrictEqual(
      verb.partizip_2,
      ["gelaufen"],
      "Partizip II should be 'gelaufen'"
    );

    // Hilfsverb - can be sein or haben depending on meaning
    assert.ok(verb.hilfsverb, "Should have Hilfsverb");
    assert.ok(
      verb.hilfsverb.includes("sein"),
      "Hilfsverb should include 'sein'"
    );
  });

  test("machen - regular verb", async () => {
    const results = await parseWord("machen", { silent: true });
    assert.ok(results, "Should return results for 'machen'");

    const verb = results.find((r) => r.wortart.includes("Verb"));
    assert.ok(verb, "Should have a Verb entry");

    // Regular verb forms
    assert.deepStrictEqual(
      verb.praeteritum,
      ["machte"],
      "Präteritum should be 'machte'"
    );
    assert.deepStrictEqual(
      verb.partizip_2,
      ["gemacht"],
      "Partizip II should be 'gemacht'"
    );
    assert.ok(
      verb.hilfsverb.includes("haben"),
      "Hilfsverb should include 'haben'"
    );
  });

  test("gehen - irregular verb with sein", async () => {
    const results = await parseWord("gehen", { silent: true });
    assert.ok(results, "Should return results for 'gehen'");

    const verb = results.find((r) => r.wortart.includes("Verb"));
    assert.ok(verb, "Should have a Verb entry");

    assert.deepStrictEqual(
      verb.praeteritum,
      ["ging"],
      "Präteritum should be 'ging'"
    );
    assert.deepStrictEqual(
      verb.partizip_2,
      ["gegangen"],
      "Partizip II should be 'gegangen'"
    );
    assert.ok(
      verb.hilfsverb.includes("sein"),
      "Hilfsverb should include 'sein'"
    );
  });
});

describe("Adjective extraction", async () => {
  test("schön - regular adjective", async () => {
    const results = await parseWord("schön", { silent: true });
    assert.ok(results, "Should return results for 'schön'");

    const adj = results.find((r) => r.wortart.includes("Adjektiv"));
    assert.ok(adj, "Should have an Adjektiv entry");

    // IPA
    assert.ok(adj.IPA, "Should have IPA");
    assert.ok(
      adj.IPA.some((ipa) => ipa.includes("ʃøːn")),
      "IPA should contain 'ʃøːn'"
    );

    // Comparison forms
    assert.deepStrictEqual(
      adj.positiv,
      ["schön"],
      "Positiv should be 'schön'"
    );
    assert.deepStrictEqual(
      adj.komparativ,
      ["schöner"],
      "Komparativ should be 'schöner'"
    );
    assert.deepStrictEqual(
      adj.superlativ,
      ["schönsten"],
      "Superlativ should be 'schönsten'"
    );
  });

  test("groß - adjective with umlaut in comparison", async () => {
    const results = await parseWord("groß", { silent: true });
    assert.ok(results, "Should return results for 'groß'");

    const adj = results.find((r) => r.wortart.includes("Adjektiv"));
    assert.ok(adj, "Should have an Adjektiv entry");

    assert.deepStrictEqual(adj.positiv, ["groß"], "Positiv should be 'groß'");
    assert.deepStrictEqual(
      adj.komparativ,
      ["größer"],
      "Komparativ should be 'größer'"
    );
  });

  test("gut - irregular adjective", async () => {
    const results = await parseWord("gut", { silent: true });
    assert.ok(results, "Should return results for 'gut'");

    const adj = results.find((r) => r.wortart.includes("Adjektiv"));
    assert.ok(adj, "Should have an Adjektiv entry");

    // gut has irregular comparison: gut - besser - am besten
    assert.deepStrictEqual(adj.positiv, ["gut"], "Positiv should be 'gut'");
    assert.deepStrictEqual(
      adj.komparativ,
      ["besser"],
      "Komparativ should be 'besser'"
    );
  });
});

describe("Edge cases and robustness", async () => {
  test("Non-existent word returns null", async () => {
    const results = await parseWord("ThisWordDefinitelyDoesNotExist12345", {
      silent: true,
    });
    assert.strictEqual(results, null, "Should return null for non-existent word");
  });

  test("Word with multiple word types (Hund)", async () => {
    const results = await parseWord("Hund", { silent: true });
    assert.ok(results, "Should return results");
    assert.ok(results.length >= 2, "Hund should have multiple word types");

    // Should have both Substantiv and Nachname
    const hasSubstantiv = results.some((r) =>
      r.wortart.includes("Substantiv")
    );
    const hasNachname = results.some((r) => r.wortart.includes("Nachname"));
    assert.ok(hasSubstantiv, "Should have Substantiv");
    assert.ok(hasNachname, "Should have Nachname");
  });

  test("Word with special characters - Größe", async () => {
    const results = await parseWord("Größe", { silent: true });
    assert.ok(results, "Should return results for 'Größe'");

    const noun = results.find((r) => r.wortart.includes("Substantiv"));
    assert.ok(noun, "Should have a Substantiv entry");
    assert.deepStrictEqual(noun.article, ["die"], "Article should be 'die'");
  });

  test("Common word - Zeit", async () => {
    const results = await parseWord("Zeit", { silent: true });
    assert.ok(results, "Should return results for 'Zeit'");

    const noun = results.find((r) => r.wortart.includes("Substantiv"));
    assert.ok(noun, "Should have a Substantiv entry");
    assert.deepStrictEqual(noun.article, ["die"], "Article should be 'die'");
    assert.ok(noun.bedeutungen, "Should have meanings");
    assert.ok(noun.beispiele, "Should have examples");
  });
});

describe("Meanings and examples extraction", async () => {
  test("Hund beispiele contains specific example sentence", async () => {
    const results = await parseWord("Hund", { silent: true });
    const noun = results.find(
      (r) => r.wortart.includes("Substantiv") && r.wortart.length === 1
    );

    const expectedExample = "Schatz, hab ich heute nacht das ganze Rindfleisch gefressen oder der Hund? ... Gott! Ich hab'n Kopf wie'n Sieb!! Wir haben ja gar kein' Hund.";
    assert.ok(
      noun.beispiele.some((ex) => ex === expectedExample),
      `Should contain exact example. Expected: "${expectedExample}". Got: ${JSON.stringify(noun.beispiele)}`
    );
  });

  test("Meanings are cleaned of wiki markup", async () => {
    const results = await parseWord("Hund", { silent: true });
    const noun = results.find(
      (r) => r.wortart.includes("Substantiv") && r.wortart.length === 1
    );

    // Check that meanings don't contain wiki markup
    for (const meaning of noun.bedeutungen) {
      assert.ok(
        !meaning.includes("[["),
        `Meaning should not contain '[['': ${meaning}`
      );
      assert.ok(
        !meaning.includes("]]"),
        `Meaning should not contain ']]': ${meaning}`
      );
      assert.ok(
        !meaning.includes("{{"),
        `Meaning should not contain '{{': ${meaning}`
      );
    }
  });

  test("Examples are cleaned of wiki markup", async () => {
    const results = await parseWord("Katze", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    if (noun.beispiele) {
      for (const example of noun.beispiele) {
        assert.ok(
          !example.includes("[["),
          `Example should not contain '[['': ${example}`
        );
        assert.ok(
          !example.includes("]]"),
          `Example should not contain ']]': ${example}`
        );
      }
    }
  });

  test("ursprünglich beispiele contains specific example sentence", async () => {
    const results = await parseWord("ursprünglich", { silent: true });
    const adj = results.find((r) => r.wortart.includes("Adjektiv"));

    const expectedExample = "Das Wort Häme (von ahd. 'hamo') bedeutet ursprünglich Angelhaken, Angelrute. Es hat mit dem 'Hamen' zu tun, einem Fangnetz mit Stiel [...], das zum Fischefangen dient.";
    assert.ok(
      adj.beispiele.some((ex) => ex === expectedExample),
      `Should contain exact example. Expected: "${expectedExample}". Got: ${JSON.stringify(adj.beispiele)}`
    );
  });

  test("gegenüber beispiele contains specific example sentence", async () => {
    const results = await parseWord("gegenüber", { silent: true });
    const entry = results.find((r) => r.beispiele && r.beispiele.length > 0);

    const expectedExample = "Gegenüber vom Riesenrad war die Mißgeburten-Schau.";
    assert.ok(
      entry.beispiele.some((ex) => ex === expectedExample),
      `Should contain exact example. Expected: "${expectedExample}". Got: ${JSON.stringify(entry.beispiele)}`
    );
  });

  test("Fußball bedeutungen contains specific meaning", async () => {
    const results = await parseWord("Fußball", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    const expectedMeaning = "Ball zur Ausübung des Sportes; Spielgerät";
    assert.ok(
      noun.bedeutungen.some((m) => m === expectedMeaning),
      `Should contain exact meaning. Expected: "${expectedMeaning}". Got: ${JSON.stringify(noun.bedeutungen)}`
    );
  });

  test("Wissenschaft beispiele contains specific example sentence", async () => {
    const results = await parseWord("Wissenschaft", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    const expectedExample = "Für die Wissenschaft steht fest, daß sich die Konzentration der Treibhausgase (wie z.B. CO₂) in der Atmosphäre erhöht und daß mit steigender Konzentration der Anteil der in der Atmosphäre eingefangenen Sonnenenergie zunimmt.";
    assert.ok(
      noun.beispiele.some((ex) => ex === expectedExample),
      `Should contain exact example. Expected: "${expectedExample}". Got: ${JSON.stringify(noun.beispiele)}`
    );
  });

  test("Gott bedeutungen contains specific meaning", async () => {
    const results = await parseWord("Gott", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    const expectedMeaning = "ohne Artikel, kein Plural: der einzige, allmächtige, unfehlbare Herr, Grund des Daseins oder je nach Auffassung: übernatürliches Wesen";
    assert.ok(
      noun.bedeutungen.some((m) => m === expectedMeaning),
      `Should contain exact meaning. Expected: "${expectedMeaning}". Got: ${JSON.stringify(noun.bedeutungen)}`
    );
  });

  test("Mutter (Substantiv, Eigenname) bedeutungen contains specific meaning", async () => {
    const results = await parseWord("Mutter", { silent: true });
    const entry = results.find(
      (r) => r.wortart.includes("Substantiv") && r.wortart.includes("Eigenname")
    );

    const expectedMeaning = '(eigene) Mutter (die mit "Mutter" bezeichnet wird und nicht unter Verwendung ihres Namens)';
    assert.ok(
      entry.bedeutungen.some((m) => m === expectedMeaning),
      `Should contain exact meaning. Expected: "${expectedMeaning}". Got: ${JSON.stringify(entry.bedeutungen)}`
    );
  });

  test("Instrument beispiele contains specific example sentence", async () => {
    const results = await parseWord("Instrument", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    const expectedExample = "GLAST (Gamma Ray Large Area Space Telescope) besteht aus zwei Instrumenten, dem Large-Area Telescope (LAT) und dem GLAST-Burstmonitor (GBM).";
    assert.ok(
      noun.beispiele.some((ex) => ex === expectedExample),
      `Should contain exact example. Expected: "${expectedExample}". Got: ${JSON.stringify(noun.beispiele)}`
    );
  });

  test("Film bedeutungen contains specific meaning", async () => {
    const results = await parseWord("Film", { silent: true });
    const noun = results.find((r) => r.wortart.includes("Substantiv"));

    const expectedMeaning = "Kunstrichtung und Industriezweig, der Filme produziert";
    assert.ok(
      noun.bedeutungen.some((m) => m === expectedMeaning),
      `Should contain exact meaning. Expected: "${expectedMeaning}". Got: ${JSON.stringify(noun.bedeutungen)}`
    );
  });
});
