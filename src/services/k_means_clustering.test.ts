import { test } from "node:test";
import assert from "node:assert/strict";
import { kMeans } from "./k_means_clustering.js";

test("clusters 2 obvious groups", () => {
  const points = [
    [0, 0], [0.1, 0.1], [0.2, 0],
    [10, 10], [10.1, 9.9], [9.9, 10.1]
  ];
  const { labels } = kMeans(points, 2, 42);
  // Points 0,1,2 should share a label; 3,4,5 another
  assert.equal(labels[0], labels[1]);
  assert.equal(labels[0], labels[2]);
  assert.equal(labels[3], labels[4]);
  assert.notEqual(labels[0], labels[3]);
});

test("single cluster", () => {
  const points = [[1, 1], [1.01, 1], [1, 1.01]];
  const { labels, centroids } = kMeans(points, 1, 0);
  assert.equal(labels.every(l => l === 0), true);
  assert.equal(centroids.length, 1);
});

test("returns k centroids", () => {
  const points = Array.from({ length: 10 }, (_, i) => [i, i]);
  const { centroids } = kMeans(points, 3, 1);
  assert.equal(centroids.length, 3);
});
