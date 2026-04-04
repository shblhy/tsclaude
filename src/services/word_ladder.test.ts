import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { wordLadder, wordLadderPath } from "./word_ladder.js";

describe("WordLadder", () => {
  it("returns shortest transformation length hit->cog", () => {
    const wordList = ["hot", "dot", "dog", "lot", "log", "cog"];
    // hit -> hot -> dot -> dog -> cog = 5 steps
    assert.equal(wordLadder("hit", "cog", wordList), 5);
  });

  it("returns 0 if no path exists", () => {
    const wordList = ["hot", "dot", "dog"];
    assert.equal(wordLadder("hit", "cog", wordList), 0);
  });

  it("same begin and end word returns 1", () => {
    assert.equal(wordLadder("hot", "hot", ["hot"]), 1);
  });

  it("direct one-letter difference returns 2", () => {
    assert.equal(wordLadder("abc", "axc", ["axc"]), 2);
  });

  it("returns actual path for hit->cog", () => {
    const wordList = ["hot", "dot", "dog", "lot", "log", "cog"];
    const path = wordLadderPath("hit", "cog", wordList);
    assert.ok(path !== null);
    assert.equal(path![0], "hit");
    assert.equal(path![path!.length - 1], "cog");
    assert.equal(path!.length, 5);
  });

  it("returns null path if no transformation exists", () => {
    const path = wordLadderPath("hit", "xyz", ["hot"]);
    assert.equal(path, null);
  });
});
