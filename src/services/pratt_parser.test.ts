import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { prattParse } from "./pratt_parser.js";

describe("Pratt Parser", () => {
  it("parses a number literal", () => {
    const ast = prattParse("42");
    assert.equal(ast.type, "number");
    assert.equal(ast.value, 42);
  });

  it("parses binary addition", () => {
    const ast = prattParse("1 + 2");
    assert.equal(ast.type, "binary");
    assert.equal(ast.op, "+");
    assert.equal(ast.left.value, 1);
    assert.equal(ast.right.value, 2);
  });

  it("respects precedence: * before +", () => {
    const ast = prattParse("1 + 2 * 3");
    assert.equal(ast.type, "binary");
    assert.equal(ast.op, "+");
    assert.equal(ast.right.op, "*");
  });

  it("handles parentheses", () => {
    const ast = prattParse("(1 + 2) * 3");
    assert.equal(ast.op, "*");
    assert.equal(ast.left.op, "+");
  });

  it("handles unary negation", () => {
    const ast = prattParse("-5");
    assert.equal(ast.type, "unary");
    assert.equal(ast.op, "-");
    assert.equal(ast.operand.value, 5);
  });

  it("handles right-associative power", () => {
    const ast = prattParse("2 ^ 3 ^ 4");
    assert.equal(ast.op, "^");
    assert.equal(ast.right.op, "^");
  });
});
