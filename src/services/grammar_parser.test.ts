import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GrammarParser } from "./grammar_parser.js";

describe("GrammarParser", () => {
  it("parses simple assignment grammar", () => {
    const parser = new GrammarParser();
    const result = parser.parse("x = 42");
    assert.equal(result.type, "assignment");
    assert.equal(result.name, "x");
    assert.equal(result.value, "42");
  });

  it("parses function call", () => {
    const parser = new GrammarParser();
    const result = parser.parse("foo(a, b)");
    assert.equal(result.type, "call");
    assert.equal(result.name, "foo");
    assert.deepEqual(result.args, ["a", "b"]);
  });

  it("parses identifier", () => {
    const parser = new GrammarParser();
    const result = parser.parse("myVar");
    assert.equal(result.type, "identifier");
    assert.equal(result.name, "myVar");
  });

  it("parses number literal", () => {
    const parser = new GrammarParser();
    const result = parser.parse("123");
    assert.equal(result.type, "number");
    assert.equal(result.value, "123");
  });

  it("returns error node for unknown input", () => {
    const parser = new GrammarParser();
    const result = parser.parse("!@#$");
    assert.equal(result.type, "error");
  });
});
