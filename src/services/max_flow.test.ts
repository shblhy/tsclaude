import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { maxFlow } from './max_flow.js';

describe('maxFlow', () => {
  it('computes max flow in simple network', () => {
    // s=0, t=3
    // 0->1 cap=10, 0->2 cap=10, 1->3 cap=10, 2->3 cap=10
    const capacity = [
      [0, 10, 10, 0],
      [0, 0, 0, 10],
      [0, 0, 0, 10],
      [0, 0, 0, 0],
    ];
    assert.equal(maxFlow(capacity, 0, 3), 20);
  });

  it('computes max flow with bottleneck', () => {
    // s=0, t=3
    // 0->1 cap=10, 0->2 cap=5, 1->3 cap=5, 2->3 cap=10, 1->2 cap=4
    // paths: 0->1->3: 5, 0->2->3: 5, 0->1->2->3: 4 = 14
    const capacity = [
      [0, 10, 5, 0],
      [0, 0, 4, 5],
      [0, 0, 0, 10],
      [0, 0, 0, 0],
    ];
    assert.equal(maxFlow(capacity, 0, 3), 14);
  });

  it('returns 0 when source equals sink', () => {
    const capacity = [[0]];
    assert.equal(maxFlow(capacity, 0, 0), 0);
  });

  it('returns 0 when no path exists', () => {
    // Disconnected: 0 -> 1  2 -> 3
    const capacity = [
      [0, 5, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 5],
      [0, 0, 0, 0],
    ];
    assert.equal(maxFlow(capacity, 0, 3), 0);
  });

  it('textbook example', () => {
    // Classic 6-node max flow
    const cap = [
      [0, 11, 12, 0, 0, 0],
      [0, 0, 0, 12, 0, 0],
      [0, 1, 0, 0, 11, 0],
      [0, 0, 0, 0, 0, 19],
      [0, 0, 0, 7, 0, 4],
      [0, 0, 0, 0, 0, 0],
    ];
    assert.equal(maxFlow(cap, 0, 5), 23);
  });
});
