import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EarleyParser } from "./earley_parser.js";

describe("EarleyParser", () => {
  it("recognizes simple arithmetic", () => {
    // Grammar: S -> S + S | num
    const parser = new EarleyParser([
      { lhs: "S", rhs: ["S", "+", "S"] },
      { lhs: "S", rhs: ["num"] },
    ], "S");
    assert.equal(parser.recognizes(["num", "+", "num"]), true);
  });

  it("rejects invalid input", () => {
    const parser = new EarleyParser([
      { lhs: "S", rhs: ["S", "+", "S"] },
      { lhs: "S", rhs: ["num"] },
    ], "S");
    assert.equal(parser.recognizes(["+"]), false);
  });

  it("recognizes single terminal", () => {
    const parser = new EarleyParser([
      { lhs: "S", rhs: ["a"] },
    ], "S");
    assert.equal(parser.recognizes(["a"]), true);
    assert.equal(parser.recognizes(["b"]), false);
  });

  it("recognizes empty via epsilon rule", () => {
    const parser = new EarleyParser([
      { lhs: "S", rhs: [] },
    ], "S");
    assert.equal(parser.recognizes([]), true);
  });

  it("recognizes chain of terminals", () => {
    const parser = new EarleyParser([
      { lhs: "S", rhs: ["a", "b", "c"] },
    ], "S");
    assert.equal(parser.recognizes(["a", "b", "c"]), true);
    assert.equal(parser.recognizes(["a", "b"]), false);
  });
});
