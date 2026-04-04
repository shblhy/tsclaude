import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TribonacciNumbers } from "./tribonacci_numbers.js";

describe("TribonacciNumbers", () => {
  it("T(0)=0, T(1)=0, T(2)=1", () => {
    const tn = new TribonacciNumbers();
    assert.equal(tn.tribonacci(0), 0);
    assert.equal(tn.tribonacci(1), 0);
    assert.equal(tn.tribonacci(2), 1);
  });

  it("first 10 tribonacci numbers", () => {
    const tn = new TribonacciNumbers();
    const expected = [0, 0, 1, 1, 2, 4, 7, 13, 24, 44];
    for (let i = 0; i < 10; i++) {
      assert.equal(tn.tribonacci(i), expected[i]);
    }
  });

  it("recurrence T(n) = T(n-1) + T(n-2) + T(n-3)", () => {
    const tn = new TribonacciNumbers();
    for (let n = 3; n <= 10; n++) {
      assert.equal(
        tn.tribonacci(n),
        tn.tribonacci(n - 1) + tn.tribonacci(n - 2) + tn.tribonacci(n - 3)
      );
    }
  });

  it("sequence returns array", () => {
    const tn = new TribonacciNumbers();
    assert.deepEqual(tn.sequence(6), [0, 0, 1, 1, 2, 4, 7]);
  });

  it("iterative matches recursive", () => {
    const tn = new TribonacciNumbers();
    for (let i = 0; i <= 12; i++) {
      assert.equal(tn.tribonacci(i), tn.tribonacciIterative(i));
    }
  });
});
