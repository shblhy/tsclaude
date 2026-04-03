import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ExpressionEvaluator } from "./expression_evaluator.ts";

describe("ExpressionEvaluator", () => {
  it("evaluates a simple number", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("42"), 42);
  });

  it("adds two numbers", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("3 + 4"), 7);
  });

  it("subtracts numbers", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("10 - 3"), 7);
  });

  it("multiplies numbers", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("3 * 4"), 12);
  });

  it("divides numbers", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("10 / 4"), 2.5);
  });

  it("respects operator precedence", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("2 + 3 * 4"), 14);
  });

  it("respects parentheses", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("(2 + 3) * 4"), 20);
  });

  it("handles unary minus", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("-5 + 10"), 5);
  });

  it("evaluates variable expressions", () => {
    const ev = new ExpressionEvaluator();
    ev.setVariables({ x: 3, y: 4 });
    assert.equal(ev.evaluate("x * x + y * y"), 25);
  });

  it("throws on unknown variable", () => {
    const ev = new ExpressionEvaluator();
    assert.throws(() => ev.evaluate("z + 1"), /Unknown variable/);
  });

  it("throws on division by zero", () => {
    const ev = new ExpressionEvaluator();
    assert.throws(() => ev.evaluate("5 / 0"), /zero/);
  });

  it("evaluates complex nested expression", () => {
    const ev = new ExpressionEvaluator();
    assert.equal(ev.evaluate("((2 + 3) * (4 - 1)) / 5"), 3);
  });
});
