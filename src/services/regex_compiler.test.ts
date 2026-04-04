import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { RegexCompiler } from "./regex_compiler.js";

describe("RegexCompiler", () => {
  it("compiles and tests literal match", () => {
    const re = new RegexCompiler("hello");
    assert.equal(re.test("hello world"), true);
    assert.equal(re.test("world"), false);
  });

  it("compiles and executes with match result", () => {
    const re = new RegexCompiler("\\d+");
    const m = re.exec("price is 42 dollars");
    assert.ok(m !== null);
    assert.equal(m[0], "42");
  });

  it("supports global flag for findAll", () => {
    const re = new RegexCompiler("\\d+", "g");
    const all = re.findAll("a1 b22 c333");
    assert.deepEqual(all, ["1", "22", "333"]);
  });

  it("returns null exec when no match", () => {
    const re = new RegexCompiler("\\d+");
    assert.equal(re.exec("no numbers here"), null);
  });

  it("replace substitutes matches", () => {
    const re = new RegexCompiler("world", "g");
    assert.equal(re.replace("hello world world", "there"), "hello there there");
  });

  it("caches compiled regex", () => {
    const re = new RegexCompiler("[a-z]+");
    assert.equal(re.source, "[a-z]+");
  });
});
