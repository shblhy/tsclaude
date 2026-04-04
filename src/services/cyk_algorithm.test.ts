import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cykParse, toCNF, CNFGrammar } from "./cyk_algorithm.js";

describe("CYK Algorithm", () => {
  // Simple grammar in CNF: S -> AB | BC, A -> BA | a, B -> CC | b, C -> AB | a
  // Recognizes: { a^n b^n c^n | n >= 1 } is NOT this grammar, let's use simpler
  // Simple palindrome-like or anbn grammar
  
  // Grammar for {a^n b^n | n >= 1}:
  // S -> AB | a (wrong for anbn, let's use arithmetic-like)
  // Let's use: S -> AB, A -> a, B -> b  (recognizes just "ab")
  const simpleGrammar: CNFGrammar = {
    start: "S",
    terminals: {
      "a": ["A"],
      "b": ["B"],
    },
    binary: [
      { lhs: "S", rhs1: "A", rhs2: "B" },
    ]
  };

  it("recognizes 'ab'", () => {
    assert.equal(cykParse(simpleGrammar, ["a", "b"]), true);
  });

  it("rejects 'ba'", () => {
    assert.equal(cykParse(simpleGrammar, ["b", "a"]), false);
  });

  it("rejects single 'a'", () => {
    assert.equal(cykParse(simpleGrammar, ["a"]), false);
  });

  // Grammar for balanced parens: S -> SS | LS, L -> (, R -> )
  // Actually let's just test simple nesting: S -> LR | LS, ...
  // For CYK we need CNF. Let's test with a known CNF grammar:
  // S -> AB | SS, A -> "(", B -> ")" which recognizes "()"
  const parenGrammar: CNFGrammar = {
    start: "S",
    terminals: {
      "(": ["A"],
      ")": ["B"],
    },
    binary: [
      { lhs: "S", rhs1: "A", rhs2: "B" },
      { lhs: "S", rhs1: "S", rhs2: "S" },
    ]
  };

  it("recognizes '()'", () => {
    assert.equal(cykParse(parenGrammar, ["(", ")"]), true);
  });

  it("recognizes '()()'", () => {
    assert.equal(cykParse(parenGrammar, ["(", ")", "(", ")"]), true);
  });

  it("rejects '((' ", () => {
    assert.equal(cykParse(parenGrammar, ["(", "("]), false);
  });
});
