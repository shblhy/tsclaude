import { strict as assert } from "assert";
import { test } from "node:test";
import { christofidesTSP } from "./christofides_tsp.js";

test("christofidesTSP: small complete graph triangle", () => {
  // 3 nodes: optimal tour = 1+2+3 = 6
  const dist = [
    [0, 1, 2],
    [1, 0, 3],
    [2, 3, 0],
  ];
  const result = christofidesTSP(dist);
  assert.ok(result.cost <= 6 * 1.5); // 1.5-approximation guarantee
  assert.equal(result.tour.length, 4); // n+1 nodes (start=end)
  assert.equal(result.tour[0], result.tour[result.tour.length - 1]);
});

test("christofidesTSP: 4 nodes", () => {
  const dist = [
    [0, 10, 15, 20],
    [10, 0, 35, 25],
    [15, 35, 0, 30],
    [20, 25, 30, 0],
  ];
  const result = christofidesTSP(dist);
  // Optimal is 80 (0->1->3->2->0)
  assert.ok(result.cost <= 80 * 1.5);
  assert.equal(result.tour.length, 5);
  assert.equal(result.tour[0], result.tour[4]);
});

test("christofidesTSP: tour visits all nodes", () => {
  const dist = [
    [0, 2, 9, 10],
    [1, 0, 6, 4],
    [15, 7, 0, 8],
    [6, 3, 12, 0],
  ];
  const result = christofidesTSP(dist);
  const visited = new Set(result.tour.slice(0, -1));
  assert.equal(visited.size, 4);
});

test("christofidesTSP: symmetric distance matrix", () => {
  const n = 5;
  const dist = [
    [0, 3, 4, 2, 7],
    [3, 0, 4, 6, 3],
    [4, 4, 0, 5, 8],
    [2, 6, 5, 0, 6],
    [7, 3, 8, 6, 0],
  ];
  const result = christofidesTSP(dist);
  assert.ok(result.cost > 0);
  assert.equal(result.tour.length, 6);
});

test("christofidesTSP: two nodes", () => {
  const dist = [
    [0, 5],
    [5, 0],
  ];
  const result = christofidesTSP(dist);
  assert.equal(result.cost, 10);
  assert.equal(result.tour.length, 3);
});
