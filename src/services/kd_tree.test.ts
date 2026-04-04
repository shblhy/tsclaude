import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { KDTree } from './kd_tree.js';

describe('KDTree', () => {
  it('builds from points and finds nearest neighbor', () => {
    const points = [[2, 3], [5, 4], [9, 6], [4, 7], [8, 1], [7, 2]];
    const tree = new KDTree(points);
    const nearest = tree.nearestNeighbor([9, 2]);
    assert.deepEqual(nearest, [8, 1]);
  });

  it('range search returns points within radius', () => {
    const points = [[1, 1], [5, 5], [3, 3], [7, 7]];
    const tree = new KDTree(points);
    const result = tree.rangeSearch([3, 3], 3);
    assert.ok(result.some(p => p[0] === 1 && p[1] === 1));
    assert.ok(result.some(p => p[0] === 3 && p[1] === 3));
    assert.ok(result.some(p => p[0] === 5 && p[1] === 5));
    assert.ok(!result.some(p => p[0] === 7 && p[1] === 7));
  });

  it('works with 3D points', () => {
    const points = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
    const tree = new KDTree(points);
    const nearest = tree.nearestNeighbor([4, 5, 5]);
    assert.deepEqual(nearest, [4, 5, 6]);
  });

  it('handles single point', () => {
    const tree = new KDTree([[1, 2]]);
    assert.deepEqual(tree.nearestNeighbor([5, 5]), [1, 2]);
  });

  it('kNearestNeighbors returns k closest points', () => {
    const points = [[1, 1], [2, 2], [5, 5], [8, 8]];
    const tree = new KDTree(points);
    const result = tree.kNearestNeighbors([3, 3], 2);
    assert.equal(result.length, 2);
    assert.ok(result.some(p => p[0] === 2 && p[1] === 2));
    assert.ok(result.some(p => p[0] === 5 && p[1] === 5));
  });
});
