import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BoggleSolver } from "./boggle_solver.js";

describe("BoggleSolver", () => {
  it("finds words in a 4x4 grid", () => {
    const board = [
      ["G", "I", "Z", "L"],
      ["U", "E", "K", "O"],
      ["Q", "S", "E", "J"],
      ["A", "T", "U", "W"],
    ];
    const dictionary = ["GEEKS", "FOR", "QUIZ", "GO", "SEE", "SEEK"];
    const solver = new BoggleSolver(board, dictionary);
    const found = solver.findWords();
    assert.ok(found.includes("SEEK") || found.includes("SEE"));
  });

  it("finds simple words in 2x2 grid", () => {
    const board = [
      ["A", "B"],
      ["C", "D"],
    ];
    const dictionary = ["AB", "BD", "ABC", "ABD", "ABDC", "CA", "DC"];
    const solver = new BoggleSolver(board, dictionary);
    const found = solver.findWords();
    assert.ok(found.includes("AB"));
    assert.ok(found.includes("ABD"));
  });

  it("returns empty array when no words found", () => {
    const board = [["X", "Y"], ["Z", "W"]];
    const dictionary = ["HELLO", "WORLD"];
    const solver = new BoggleSolver(board, dictionary);
    assert.deepEqual(solver.findWords(), []);
  });

  it("does not reuse cells in same path", () => {
    const board = [["A", "B"], ["C", "D"]];
    const dictionary = ["ABA"]; // A appears once, can't use it twice adjacently
    const solver = new BoggleSolver(board, dictionary);
    const found = solver.findWords();
    assert.equal(found.includes("ABA"), false);
  });

  it("returns unique words only", () => {
    const board = [["A", "B"], ["C", "D"]];
    const dictionary = ["AB", "AB"];
    const solver = new BoggleSolver(board, dictionary);
    const found = solver.findWords();
    const abCount = found.filter(w => w === "AB").length;
    assert.equal(abCount, 1);
  });
});
