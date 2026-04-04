import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shuntingYard, evaluateRPN } from "./shunting_yard.js";

describe("ShuntingYard", () => {
  it("converts simple addition to RPN", () => {
    // "3 + 4" -> ["3", "4", "+"]
    assert.deepEqual(shuntingYard("3 + 4"), ["3", "4", "+"]);
  });

  it("handles operator precedence", () => {
    // "3 + 4 * 2" -> ["3", "4", "2", "*", "+"]
    assert.deepEqual(shuntingYard("3 + 4 * 2"), ["3", "4", "2", "*", "+"]);
  });

  it("handles parentheses", () => {
    // "( 3 + 4 ) * 2" -> ["3", "4", "+", "2", "*"]
    assert.deepEqual(shuntingYard("( 3 + 4 ) * 2"), ["3", "4", "+", "2", "*"]);
  });

  it("handles right-associative power operator", () => {
    // "2 ^ 3 ^ 2" -> ["2", "3", "2", "^", "^"]  (right-assoc)
    assert.deepEqual(shuntingYard("2 ^ 3 ^ 2"), ["2", "3", "2", "^", "^"]);
  });

  it("evaluates RPN correctly", () => {
    assert.equal(evaluateRPN(["3", "4", "+"]), 7);
    assert.equal(evaluateRPN(["3", "4", "2", "*", "+"]), 11);
    assert.equal(evaluateRPN(["3", "4", "+", "2", "*"]), 14);
  });

  it("evaluates full expression", () => {
    const rpn = shuntingYard("( 2 + 3 ) * ( 4 - 1 )");
    assert.equal(evaluateRPN(rpn), 15);
  });
});
