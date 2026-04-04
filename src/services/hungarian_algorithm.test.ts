import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HungarianAlgorithm } from './hungarian_algorithm.js';

describe('HungarianAlgorithm', () => {
  it('solves 2x2 cost matrix', () => {
    // cost[i][j] = cost of assigning worker i to job j
    const cost = [[4, 1], [2, 3]];
    const result = new HungarianAlgorithm(cost).solve();
    // optimal: worker0->job1(1) + worker1->job0(2) = 3
    assert.equal(result.totalCost, 3);
  });

  it('solves 3x3 cost matrix', () => {
    const cost = [
      [9, 2, 7],
      [3, 6, 4],
      [1, 8, 5]
    ];
    const result = new HungarianAlgorithm(cost).solve();
    // optimal: 2+4+1 = 7  (worker0->job1, worker1->job2, worker2->job0)
    assert.equal(result.totalCost, 7);
  });

  it('returns valid assignment', () => {
    const cost = [[1, 2], [3, 4]];
    const result = new HungarianAlgorithm(cost).solve();
    assert.equal(result.assignment.length, 2);
    const jobs = new Set(result.assignment);
    assert.equal(jobs.size, 2);
  });

  it('handles 1x1 matrix', () => {
    const cost = [[5]];
    const result = new HungarianAlgorithm(cost).solve();
    assert.equal(result.totalCost, 5);
    assert.deepEqual(result.assignment, [0]);
  });
});
