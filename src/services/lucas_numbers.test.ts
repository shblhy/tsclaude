import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LucasNumbers } from "./lucas_numbers.js";

describe("LucasNumbers", () => {
  it("L(0) = 2", () => {
    const ln = new LucasNumbers();
    assert.equal(ln.lucas(0), 2);
  });

  it("L(1) = 1", () => {
    const ln = new LucasNumbers();
    assert.equal(ln.lucas(1), 1);
  });

  it("first 10 Lucas numbers", () => {
    const ln = new LucasNumbers();
    const expected = [2, 1, 3, 4, 7, 11, 18, 29, 47, 76];
    for (let i = 0; i < 10; i++) {
      assert.equal(ln.lucas(i), expected[i]);
    }
  });

  it("satisfies L(n) = F(n-1) + F(n+1)", () => {
    const ln = new LucasNumbers();
    // L(n) = F(n-1) + F(n+1) where F is Fibonacci
    const fib = (n: number): number => {
      if (n <= 0) return 0;
      if (n === 1) return 1;
      let a = 0, b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return b;
    };
    for (let n = 1; n <= 8; n++) {
      assert.equal(ln.lucas(n), fib(n - 1) + fib(n + 1));
    }
  });

  it("sequence returns array", () => {
    const ln = new LucasNumbers();
    assert.deepEqual(ln.sequence(5), [2, 1, 3, 4, 7, 11]);
  });
});
