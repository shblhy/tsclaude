import { strict as assert } from "assert";
import { test } from "node:test";
import { stoerWagnerMinCut } from "./stoer_wagner_mincut.js";

test("stoerWagnerMinCut: simple 4-node graph", () => {
  // Graph: 0-1 (2), 0-2 (3), 1-2 (1), 1-3 (2), 2-3 (4)
  // Min cut: isolate node 0: 0-1(2)+0-2(3)=5
  const edges = [
    [0, 1, 2],
    [0, 2, 3],
    [1, 2, 1],
    [1, 3, 2],
    [2, 3, 4],
  ];
  const result = stoerWagnerMinCut(4, edges);
  assert.equal(result.minCut, 5);
});

test("stoerWagnerMinCut: two-component graph", () => {
  // Bridge edge with weight 1 connecting two triangles
  const edges = [
    [0, 1, 5],
    [0, 2, 5],
    [1, 2, 5],
    [3, 4, 5],
    [3, 5, 5],
    [4, 5, 5],
    [2, 3, 1], // bridge
  ];
  const result = stoerWagnerMinCut(6, edges);
  assert.equal(result.minCut, 1);
});

test("stoerWagnerMinCut: single edge", () => {
  const edges = [[0, 1, 7]];
  const result = stoerWagnerMinCut(2, edges);
  assert.equal(result.minCut, 7);
});

test("stoerWagnerMinCut: complete graph K4 uniform weights", () => {
  const edges = [
    [0, 1, 1],
    [0, 2, 1],
    [0, 3, 1],
    [1, 2, 1],
    [1, 3, 1],
    [2, 3, 1],
  ];
  const result = stoerWagnerMinCut(4, edges);
  assert.equal(result.minCut, 3);
});

test("stoerWagnerMinCut: partition is returned", () => {
  const edges = [
    [0, 1, 2],
    [0, 2, 3],
    [1, 2, 1],
    [1, 3, 2],
    [2, 3, 4],
  ];
  const result = stoerWagnerMinCut(4, edges);
  assert.ok(result.partition !== undefined);
  assert.ok(Array.isArray(result.partition));
  assert.ok(result.partition.length >= 1);
  assert.ok(result.partition.length <= 3);
});
