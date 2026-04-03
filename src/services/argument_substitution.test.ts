/**
 * TDD: ArgumentSubstitution - 参数替换器
 *
 * 对应 Claude Code 的 argumentSubstitution.ts
 * 在 skill/command 模板中替换 $ARGUMENTS, $0, $1, 命名参数等占位符
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseArguments,
  parseArgumentNames,
  generateProgressiveArgumentHint,
  substituteArguments,
} from "./argument_substitution.ts";

describe("parseArguments", () => {
  it("returns empty array for undefined", () => {
    assert.deepEqual(parseArguments(undefined), []);
  });

  it("returns empty array for empty string", () => {
    assert.deepEqual(parseArguments(""), []);
  });

  it("returns empty array for whitespace only", () => {
    assert.deepEqual(parseArguments("   "), []);
  });

  it("splits simple space-separated args", () => {
    assert.deepEqual(parseArguments("foo bar baz"), ["foo", "bar", "baz"]);
  });

  it("handles double-quoted argument with spaces", () => {
    const result = parseArguments('"hello world" foo');
    assert.deepEqual(result, ["hello world", "foo"]);
  });

  it("handles single-quoted argument with spaces", () => {
    const result = parseArguments("'hello world' bar");
    assert.deepEqual(result, ["hello world", "bar"]);
  });

  it("handles multiple quoted args", () => {
    const result = parseArguments('"arg one" "arg two"');
    assert.deepEqual(result, ["arg one", "arg two"]);
  });
});

describe("parseArgumentNames", () => {
  it("returns empty for undefined", () => {
    assert.deepEqual(parseArgumentNames(undefined), []);
  });

  it("parses space-separated string", () => {
    assert.deepEqual(parseArgumentNames("foo bar baz"), ["foo", "bar", "baz"]);
  });

  it("parses array input", () => {
    assert.deepEqual(parseArgumentNames(["foo", "bar"]), ["foo", "bar"]);
  });

  it("filters out empty strings", () => {
    assert.deepEqual(parseArgumentNames(["foo", "", "bar"]), ["foo", "bar"]);
  });

  it("filters out purely numeric names (conflict with $0, $1)", () => {
    assert.deepEqual(parseArgumentNames(["foo", "1", "bar"]), ["foo", "bar"]);
  });
});

describe("generateProgressiveArgumentHint", () => {
  it("returns undefined when all args provided", () => {
    assert.equal(generateProgressiveArgumentHint(["a", "b"], ["x", "y"]), undefined);
  });

  it("returns hint for remaining unfilled args", () => {
    const hint = generateProgressiveArgumentHint(["a", "b", "c"], ["x"]);
    assert.equal(hint, "[b] [c]");
  });

  it("returns all args as hints when none provided", () => {
    const hint = generateProgressiveArgumentHint(["name", "version"], []);
    assert.equal(hint, "[name] [version]");
  });

  it("returns undefined for empty argNames", () => {
    assert.equal(generateProgressiveArgumentHint([], []), undefined);
  });
});

describe("substituteArguments", () => {
  it("returns content unchanged when args is undefined", () => {
    assert.equal(substituteArguments("hello $ARGUMENTS", undefined), "hello $ARGUMENTS");
  });

  it("replaces $ARGUMENTS with full args string", () => {
    const result = substituteArguments("run $ARGUMENTS now", "foo bar");
    assert.equal(result, "run foo bar now");
  });

  it("replaces $ARGUMENTS[0] with first arg", () => {
    const result = substituteArguments("first: $ARGUMENTS[0]", "hello world");
    assert.equal(result, "first: hello");
  });

  it("replaces $ARGUMENTS[1] with second arg", () => {
    const result = substituteArguments("second: $ARGUMENTS[1]", "hello world");
    assert.equal(result, "second: world");
  });

  it("replaces $0 shorthand with first arg", () => {
    const result = substituteArguments("val=$0", "abc def");
    assert.equal(result, "val=abc");
  });

  it("replaces $1 shorthand with second arg", () => {
    const result = substituteArguments("val=$1", "abc def");
    assert.equal(result, "val=def");
  });

  it("replaces named argument $name", () => {
    const result = substituteArguments("hello $name!", "Alice", true, ["name"]);
    assert.equal(result, "hello Alice!");
  });

  it("replaces multiple named arguments", () => {
    const result = substituteArguments("$greeting $person", "Hello Bob", true, ["greeting", "person"]);
    assert.equal(result, "Hello Bob");
  });

  it("appends ARGUMENTS when no placeholder and appendIfNoPlaceholder=true", () => {
    const result = substituteArguments("do something", "extra args", true);
    assert.ok(result.includes("ARGUMENTS: extra args"));
  });

  it("does not append when appendIfNoPlaceholder=false", () => {
    const result = substituteArguments("do something", "extra args", false);
    assert.equal(result, "do something");
  });

  it("out-of-range index replaced with empty string", () => {
    const result = substituteArguments("$ARGUMENTS[5]", "only one");
    assert.equal(result, "");
  });
});
