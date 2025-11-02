import { test } from "node:test";
import assert from "node:assert";
import { fetchEntry } from "../src/fetcher.js";

test("fetchEntry - should fetch a valid German word", async () => {
  const result = await fetchEntry("Hund");

  assert.ok(result, "Result should not be null");
  assert.ok(result.parse, "Result should have parse property");
  assert.ok(result.parse.wikitext, "Result should have wikitext");
  assert.ok(result.parse.wikitext["*"], "Wikitext should have content");
});

test("fetchEntry - should return null for non-existent word", async () => {
  const result = await fetchEntry("ThisWordDefinitelyDoesNotExist12345");

  assert.strictEqual(result, null, "Result should be null for non-existent word");
});

test("fetchEntry - wikitext should contain German content", async () => {
  const result = await fetchEntry("Katze");

  assert.ok(result, "Result should not be null");
  const wikitext = result.parse.wikitext["*"];

  // Should contain German language markers
  assert.ok(wikitext.includes("Deutsch"), "Wikitext should contain 'Deutsch'");
});
