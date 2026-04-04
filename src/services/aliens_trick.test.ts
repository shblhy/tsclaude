import { strict as assert } from "assert";
import { test } from "node:test";
import { aliensDP, aliensKSegments } from "./aliens_trick.js";

// Problem: partition array into exactly k segments to minimize sum of segment costs
// Classic use case: divide [a1..an] into k parts to minimize sum of squared segment sums

// Cost function: cost of segment [l, r] = (sum from l to r)^2
function makeSegCost(arr: number[]): (l: number, r: number) => number {
  const prefix = [0];
  for (const x of arr) prefix.push(prefix[prefix.length - 1] + x);
  return (l, r) => {
    const s = prefix[r + 1] - prefix[l];
    return s * s;
  };
}

test("aliensKSegments: single segment", () => {
  const arr = [1, 2, 3, 4];
  const cost = makeSegCost(arr);
  const result = aliensKSegments(arr.length, 1, cost);
  // 1 segment: cost = (1+2+3+4)^2 = 100
  assert.strictEqual(result, 100);
});

test("aliensKSegments: n segments (each element alone)", () => {
  const arr = [1, 2, 3, 4];
  const cost = makeSegCost(arr);
  const result = aliensKSegments(arr.length, 4, cost);
  // 4 segments of 1 each: 1^2 + 2^2 + 3^2 + 4^2 = 1+4+9+16 = 30
  assert.strictEqual(result, 30);
});

test("aliensKSegments: k=2 optimal split", () => {
  const arr = [1, 1, 1, 1, 1, 1];
  const cost = makeSegCost(arr);
  const result = aliensKSegments(arr.length, 2, cost);
  // Optimal: [1,1,1] and [1,1,1] => 3^2 + 3^2 = 18
  assert.strictEqual(result, 18);
});

test("aliensDP solves k-segment partition problem", () => {
  const arr = [3, 1, 4, 1, 5, 9];
  const cost = makeSegCost(arr);
  const n = arr.length;

  // Try k=2
  const res2 = aliensKSegments(n, 2, cost);
  // Verify by brute force
  let bruteMin2 = Infinity;
  for (let split = 0; split < n - 1; split++) {
    const c = cost(0, split) + cost(split + 1, n - 1);
    if (c < bruteMin2) bruteMin2 = c;
  }
  assert.strictEqual(res2, bruteMin2);
});

test("aliensDP agrees with brute force for k=3", () => {
  const arr = [1, 2, 3, 4, 5];
  const cost = makeSegCost(arr);
  const n = arr.length;

  let bruteMin3 = Infinity;
  for (let i = 0; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      const c = cost(0, i) + cost(i + 1, j) + cost(j + 1, n - 1);
      if (c < bruteMin3) bruteMin3 = c;
    }
  }

  const res3 = aliensKSegments(n, 3, cost);
  assert.strictEqual(res3, bruteMin3);
});
