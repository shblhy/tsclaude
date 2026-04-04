import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { VPTree } from "./vp_tree.js";

describe("VPTree", () => {
  const euclidean = (a: number[], b: number[]) =>
    Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));

  it("finds nearest neighbor", () => {
    const points = [[1, 2], [3, 4], [5, 6], [7, 8]];
    const tree = new VPTree(points, euclidean);
    const result = tree.nearestNeighbor([3.1, 3.9]);
    assert.deepEqual(result, [3, 4]);
  });

  it("finds k nearest neighbors in order", () => {
    const points = [[0, 0], [1, 0], [2, 0], [3, 0], [10, 0]];
    const tree = new VPTree(points, euclidean);
    const results = tree.kNearest([0, 0], 3);
    assert.equal(results.length, 3);
    assert.deepEqual(results[0], [0, 0]);
    assert.deepEqual(results[1], [1, 0]);
    assert.deepEqual(results[2], [2, 0]);
  });

  it("finds points within radius", () => {
    const points = [[0, 0], [1, 0], [3, 0], [10, 0]];
    const tree = new VPTree(points, euclidean);
    const results = tree.rangeSearch([0, 0], 2);
    assert.equal(results.length, 2);
  });

  it("works with string edit distance", () => {
    const editDist = (a: string, b: string): number => {
      const m = a.length, n = b.length;
      const dp = Array.from({ length: m + 1 }, (_, i) =>
        Array.from({ length: n + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0)
      );
      for (let i = 1; i <= m; i++)
        for (let j = 1; j <= n; j++)
          dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
      return dp[m][n];
    };
    const words = ["cat", "car", "bar", "bat", "hat"];
    const tree = new VPTree(words, editDist);
    const result = tree.nearestNeighbor("can");
    assert.ok(["cat", "car"].includes(result));
  });

  it("handles single element", () => {
    const tree = new VPTree([[5, 5]], euclidean);
    assert.deepEqual(tree.nearestNeighbor([0, 0]), [5, 5]);
  });
});
