import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { wqsBinarySearch } from "./wqs_binary_search.js";

describe("wqsBinarySearch", () => {
  it("solves basic edge-count constrained optimal matching", () => {
    // Classic problem: select exactly k elements to maximize sum,
    // where each pair of adjacent selected elements contributes a bonus.
    // Here we use a simple test: maximize sum of k elements from array with penalty per selected element.
    // Sum of k largest elements from [3,1,4,1,5,9,2,6] with k=3 should be 9+6+5=20
    const arr = [3, 1, 4, 1, 5, 9, 2, 6];
    const k = 3;
    // dp(lambda) = max sum of any subset where each selection costs lambda
    // At optimal lambda, count == k
    const dpWithLambda = (lambda: number): { value: number; count: number } => {
      // Greedily pick elements with value > lambda
      let value = 0;
      let count = 0;
      for (const x of arr) {
        if (x > lambda) {
          value += x - lambda;
          count++;
        }
      }
      return { value: value + k * lambda, count };
    };
    const result = wqsBinarySearch(0, 10, k, dpWithLambda);
    assert.equal(result, 20);
  });

  it("handles k=1 case", () => {
    const arr = [3, 7, 2, 9, 1];
    const k = 1;
    const dpWithLambda = (lambda: number): { value: number; count: number } => {
      let best = -Infinity;
      let count = 0;
      for (const x of arr) {
        if (x - lambda > best) {
          best = x - lambda;
          count = 1;
        }
      }
      return { value: best + k * lambda, count };
    };
    const result = wqsBinarySearch(0, 10, k, dpWithLambda);
    assert.equal(result, 9);
  });
});
