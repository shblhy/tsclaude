import { strict as assert } from "assert";
import { test } from "node:test";
import { LevenshteinAutomaton } from "./levenshtein_automaton";

test("LevenshteinAutomaton exact match (distance 0)", () => {
  const lev = new LevenshteinAutomaton("hello", 0);
  assert.equal(lev.matches("hello"), true);
  assert.equal(lev.matches("hell"), false);
  assert.equal(lev.matches("helloo"), false);
});

test("LevenshteinAutomaton distance 1", () => {
  const lev = new LevenshteinAutomaton("cat", 1);
  assert.equal(lev.matches("cat"), true);  // exact
  assert.equal(lev.matches("bat"), true);  // substitution
  assert.equal(lev.matches("ca"), true);   // deletion
  assert.equal(lev.matches("cats"), true); // insertion
  assert.equal(lev.matches("dog"), false); // too different
});

test("LevenshteinAutomaton distance 2", () => {
  const lev = new LevenshteinAutomaton("kitten", 2);
  assert.equal(lev.matches("kitten"), true);
  assert.equal(lev.matches("sitten"), true);  // 1 sub
  assert.equal(lev.matches("sittin"), true);  // 2 subs
  assert.equal(lev.matches("sitting"), false); // 3 edits
});

test("LevenshteinAutomaton empty string", () => {
  const lev = new LevenshteinAutomaton("", 1);
  assert.equal(lev.matches(""), true);
  assert.equal(lev.matches("a"), true);
  assert.equal(lev.matches("ab"), false);
});

test("LevenshteinAutomaton getDistance", () => {
  const lev = new LevenshteinAutomaton("abc", 3);
  assert.equal(lev.getDistance("abc"), 0);
  assert.equal(lev.getDistance("ab"), 1);
  assert.equal(lev.getDistance("a"), 2);
  assert.equal(lev.getDistance(""), 3);
});

test("LevenshteinAutomaton filterWords", () => {
  const lev = new LevenshteinAutomaton("test", 1);
  const words = ["test", "text", "best", "rest", "testing", "foo"];
  const result = lev.filterWords(words);
  assert.deepEqual(result.sort(), ["best", "rest", "test", "text"].sort());
});
