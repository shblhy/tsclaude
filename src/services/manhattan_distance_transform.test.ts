import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { manhattanDistanceTransform } from "./manhattan_distance_transform.js";

describe("manhattanDistanceTransform", () => {
  it("should compute distance from source cells", () => {
    const grid = [
      [1, 0, 0],
      [0, 0, 0],
      [0, 0, 1]
    ];
    const dist = manhattanDistanceTransform(grid);
    assert.equal(dist[0][0], 0);
    assert.equal(dist[2][2], 0);
    assert.equal(dist[0][1], 1);
    assert.equal(dist[1][1], 2); // min(dist to (0,0), dist to (2,2)) = min(2,2) = 2
  });

  it("should handle all sources", () => {
    const grid = [[1,1],[1,1]];
    const dist = manhattanDistanceTransform(grid);
    assert.equal(dist[0][0], 0);
    assert.equal(dist[1][1], 0);
  });

  it("should handle no sources", () => {
    const grid = [[0,0],[0,0]];
    const dist = manhattanDistanceTransform(grid);
    assert.equal(dist[0][0], Infinity);
  });

  it("should compute correct distance", () => {
    const grid = [[1,0,0,0,0]];
    const dist = manhattanDistanceTransform(grid);
    assert.equal(dist[0][0], 0);
    assert.equal(dist[0][4], 4);
  });
});
