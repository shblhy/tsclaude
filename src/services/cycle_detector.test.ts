import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectCycle, hasCycleFloyd } from './cycle_detector.js';

describe('cycleDetector', () => {
  describe('detectCycle (graph)', () => {
    it('detects cycle in directed graph', () => {
      const adj = new Map([
        [0, [1]],
        [1, [2]],
        [2, [0]],
      ]);
      assert.equal(detectCycle(adj, 3), true);
    });

    it('returns false for acyclic directed graph', () => {
      const adj = new Map([
        [0, [1]],
        [1, [2]],
        [2, []],
      ]);
      assert.equal(detectCycle(adj, 3), false);
    });

    it('detects self-loop', () => {
      const adj = new Map([[0, [0]]]);
      assert.equal(detectCycle(adj, 1), true);
    });

    it('handles disconnected graph with cycle', () => {
      const adj = new Map([
        [0, [1]],
        [1, []],
        [2, [3]],
        [3, [2]],
      ]);
      assert.equal(detectCycle(adj, 4), true);
    });

    it('handles empty graph', () => {
      assert.equal(detectCycle(new Map(), 0), false);
    });
  });

  describe('hasCycleFloyd (linked list)', () => {
    it('detects cycle in linked list', () => {
      // 0 -> 1 -> 2 -> 3 -> 1 (cycle)
      const list = [1, 2, 3, 1];
      assert.equal(hasCycleFloyd(list), true);
    });

    it('returns false for acyclic list', () => {
      const list = [1, 2, 3, -1];
      assert.equal(hasCycleFloyd(list), false);
    });

    it('handles single node no cycle', () => {
      assert.equal(hasCycleFloyd([-1]), false);
    });

    it('handles single node with self-loop', () => {
      assert.equal(hasCycleFloyd([0]), true);
    });
  });
});
