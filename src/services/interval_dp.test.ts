import { strict as assert } from "assert";
import { test } from "node:test";
import {
  matrixChainOrder,
  optimalBST,
  burstBalloons,
  intervalDp,
} from "./interval_dp.js";

test("matrixChainOrder: classic example", () => {
  // Matrices: 10x30, 30x5, 5x60
  const dims = [10, 30, 5, 60];
  const { cost } = matrixChainOrder(dims);
  assert.strictEqual(cost, 4500); // 10*30*5 + 10*5*60 = 1500+3000=4500
});

test("matrixChainOrder: two matrices", () => {
  const dims = [2, 3, 4];
  const { cost } = matrixChainOrder(dims);
  assert.strictEqual(cost, 24); // 2*3*4 = 24
});

test("matrixChainOrder: single matrix", () => {
  const dims = [5, 10];
  const { cost } = matrixChainOrder(dims);
  assert.strictEqual(cost, 0);
});

test("optimalBST: uniform probabilities", () => {
  // 3 keys with equal probability
  const probs = [0.25, 0.25, 0.25, 0.25]; // 1 dummy + 3 keys
  const cost = optimalBST(probs);
  assert.ok(cost > 0);
});

test("burstBalloons: example", () => {
  // [3,1,5,8] -> max coins = 167
  const coins = burstBalloons([3, 1, 5, 8]);
  assert.strictEqual(coins, 167);
});

test("burstBalloons: single balloon", () => {
  const coins = burstBalloons([5]);
  assert.strictEqual(coins, 5);
});

test("intervalDp: palindrome partition", () => {
  // Min cuts to partition "aab" into palindromes: 1 cut (a|ab -> a|a|b)
  // Using generic interval DP
  const s = "aab";
  const n = s.length;
  // isPalin[i][j]
  const isPalin = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let i = 0; i < n; i++) isPalin[i][i] = true;
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) {
        isPalin[i][j] = len === 2 || isPalin[i + 1][j - 1];
      }
    }
  }
  // dp[i][j] = min cuts in s[i..j]
  const result = intervalDp<number>(
    n,
    (i, j) => (isPalin[i][j] ? 0 : Infinity),
    (left, right, _i, _k, _j) => left + right + 1,
    Math.min
  );
  assert.ok(result[0][n - 1] <= 2);
});
