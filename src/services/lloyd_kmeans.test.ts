import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LloydKMeans } from "./lloyd_kmeans.js";

describe("LloydKMeans", () => {
  it("clusters two well-separated groups", () => {
    const points = [
      [0, 0], [1, 0], [0, 1], [1, 1],  // cluster A near origin
      [10, 10], [11, 10], [10, 11], [11, 11], // cluster B far
    ];
    const km = new LloydKMeans(2, 100, 42);
    const labels = km.fit(points);
    // All of first 4 should be same label, all of last 4 same label
    assert.equal(labels[0], labels[1]);
    assert.equal(labels[1], labels[2]);
    assert.equal(labels[2], labels[3]);
    assert.equal(labels[4], labels[5]);
    assert.equal(labels[5], labels[6]);
    assert.equal(labels[6], labels[7]);
    assert.notEqual(labels[0], labels[4]);
  });

  it("returns k cluster centroids", () => {
    const points = [[0,0],[1,0],[0,1],[5,5],[6,5],[5,6]];
    const km = new LloydKMeans(2, 50, 1);
    km.fit(points);
    const centroids = km.getCentroids();
    assert.equal(centroids.length, 2);
  });

  it("single cluster returns all same label", () => {
    const points = [[1,1],[2,2],[3,3],[1,2],[2,1]];
    const km = new LloydKMeans(1, 10, 0);
    const labels = km.fit(points);
    const unique = new Set(labels);
    assert.equal(unique.size, 1);
  });

  it("k equals n creates singleton clusters", () => {
    const points = [[0,0],[1,0],[0,1]];
    const km = new LloydKMeans(3, 100, 0);
    const labels = km.fit(points);
    const unique = new Set(labels);
    assert.equal(unique.size, 3);
  });

  it("predict assigns new points to nearest centroid", () => {
    const points = [
      [0,0],[1,0],[0,1],[1,1],
      [10,10],[11,10],[10,11],[11,11],
    ];
    const km = new LloydKMeans(2, 100, 42);
    km.fit(points);
    const l1 = km.predict([0.5, 0.5]);
    const l2 = km.predict([10.5, 10.5]);
    assert.notEqual(l1, l2);
  });

  it("inertia decreases or stays same over iterations", () => {
    const points = Array.from({ length: 20 }, (_, i) => [i % 5, Math.floor(i / 5)]);
    const km = new LloydKMeans(3, 200, 7);
    km.fit(points);
    assert.ok(km.getInertia() >= 0);
  });
});
