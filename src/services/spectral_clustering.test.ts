import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spectralClustering, buildGaussianAffinity } from './spectral_clustering.js';

describe('SpectralClustering', () => {
  it('clusters clearly separated 2D points into 2 groups', () => {
    // Two well-separated clusters
    const points = [
      [0, 0], [0.1, 0.1], [0.2, 0],   // cluster 0
      [10, 10], [10.1, 9.9], [10, 10.2] // cluster 1
    ];
    const W = buildGaussianAffinity(points, 1.0);
    const labels = spectralClustering(W, 2, points.length);
    // Both cluster groups should have same label within each group
    assert.equal(labels[0], labels[1]);
    assert.equal(labels[1], labels[2]);
    assert.equal(labels[3], labels[4]);
    assert.equal(labels[4], labels[5]);
    // The two groups should be different
    assert.notEqual(labels[0], labels[3]);
  });

  it('clusters single cluster', () => {
    const points = [[0,0],[1,0],[0,1]];
    const W = buildGaussianAffinity(points, 2.0);
    const labels = spectralClustering(W, 1, points.length);
    assert.ok(labels.every(l => l === 0));
  });

  it('builds gaussian affinity matrix with correct size', () => {
    const points = [[0,0],[1,0],[2,0]];
    const W = buildGaussianAffinity(points, 1.0);
    assert.equal(W.length, 3);
    assert.equal(W[0].length, 3);
    // diagonal should be 1
    assert.ok(Math.abs(W[0][0] - 1) < 1e-9);
    // W is symmetric
    assert.ok(Math.abs(W[0][1] - W[1][0]) < 1e-9);
  });
});
