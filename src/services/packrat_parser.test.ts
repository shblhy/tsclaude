import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildPackratParser, PackratGrammar } from "./packrat_parser.js";

describe("Packrat Parser", () => {
  it("parses a literal string", () => {
    const grammar: PackratGrammar = {
      start: { type: "literal", value: "hello" }
    };
    const parser = buildPackratParser(grammar);
    const result = parser.parse("hello");
    assert.ok(result.success);
    assert.equal(result.value, "hello");
  });

  it("fails on mismatched literal", () => {
    const grammar: PackratGrammar = {
      start: { type: "literal", value: "hello" }
    };
    const parser = buildPackratParser(grammar);
    const result = parser.parse("world");
    assert.equal(result.success, false);
  });

  it("parses sequence of two literals", () => {
    const grammar: PackratGrammar = {
      start: { type: "seq", rules: ["a", "b"] },
      a: { type: "literal", value: "foo" },
      b: { type: "literal", value: "bar" }
    };
    const parser = buildPackratParser(grammar);
    const result = parser.parse("foobar");
    assert.ok(result.success);
  });

  it("parses ordered choice", () => {
    const grammar: PackratGrammar = {
      start: { type: "choice", rules: ["a", "b"] },
      a: { type: "literal", value: "foo" },
      b: { type: "literal", value: "bar" }
    };
    const parser = buildPackratParser(grammar);
    assert.ok(parser.parse("foo").success);
    assert.ok(parser.parse("bar").success);
    assert.equal(parser.parse("baz").success, false);
  });

  it("uses memoization (parse same rule twice)", () => {
    const grammar: PackratGrammar = {
      start: { type: "seq", rules: ["a", "a"] },
      a: { type: "literal", value: "x" }
    };
    const parser = buildPackratParser(grammar);
    const result = parser.parse("xx");
    assert.ok(result.success);
  });
});
