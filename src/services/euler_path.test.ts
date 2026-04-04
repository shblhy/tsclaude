import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findEulerianPath, hasEulerianCircuit } from './euler_path.js';

describe('eulerPath', () => {
  describe('hasEulerianCircuit', () => {
    it('returns true for graph with all even degrees', () => {
      // Triangle: 0-1-2-0
      const adj = new Map([[0, [1, 2]], [1, [0, 2]], [2, [0, 1]]]);
      assert.equal(hasEulerianCircuit(adj, 3), true);
    });

    it('returns false when odd-degree nodes exist', () => {
      // Path: 0-1-2
      const adj = new Map([[0, [1]], [1, [0, 2]], [2, [1]]]);
      assert.equal(hasEulerianCircuit(adj, 3), false);
    });
  });

  describe('findEulerianPath', () => {
    it('finds Eulerian circuit in triangle', () => {
      const adj = new Map([[0, [1, 2]], [1, [0, 2]], [2, [0, 1]]]);
      const path = findEulerianPath(adj, 3);
      assert.ok(path !== null);
      assert.equal(path!.length, 4); // 3 edges + 1
      assert.equal(path![0], path![path!.length - 1]); // circuit
    });

    it('finds Eulerian path between two odd-degree nodes', () => {
      // 0-1-2-3 path graph: edges 0-1, 1-2, 2-3 => 3 edges, path length 4
      const adj = new Map([
        [0, [1]], [1, [0, 2]], [2, [1, 3]], [3, [2]]
      ]);
      const path = findEulerianPath(adj, 4);
      assert.ok(path !== null);
      assert.equal(path!.length, 4); // 3 edges + 1
    });

    it('returns null when more than 2 odd-degree nodes', () => {
      // Create a graph where 4 nodes have odd degree
      // 0-1, 0-2, 0-3, 1-2 => degrees: 0=3, 1=2, 2=2, 3=1 => only 2 odd
      // Need 4 odd degree nodes: triangle 0-1-2-0 plus extra edges
      // 0-1, 1-2, 2-3, 3-4 (4 odd-degree nodes: 0,1 wait that's wrong)
      // Actually: star graph K1,4 center=0, leaves=1,2,3,4
      // degrees: 0=4 (even), 1=2=3=4=1 (odd) => 4 odd-degree nodes
      const badAdj = new Map([
        [0, [1, 2, 3, 4]],
        [1, [0]],
        [2, [0]],
        [3, [0]],
        [4, [0]],
      ]);
      const path = findEulerianPath(badAdj, 5);
      assert.equal(path, null);
    });

    it('handles simple edge', () => {
      const adj = new Map([[0, [1]], [1, [0]]]);
      const path = findEulerianPath(adj, 2);
      assert.ok(path !== null);
      assert.equal(path!.length, 2); // 1 edge => 2 nodes in path
    });
  });
});
