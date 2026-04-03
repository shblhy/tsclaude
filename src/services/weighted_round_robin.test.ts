import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { WeightedRoundRobin } from './weighted_round_robin.ts';

describe('WeightedRoundRobin', () => {
  it('returns null when no nodes', () => {
    const wrr = new WeightedRoundRobin();
    assert.equal(wrr.next(), null);
  });

  it('always returns single node', () => {
    const wrr = new WeightedRoundRobin();
    wrr.addNode({ id: 'A', weight: 5 });
    for (let i = 0; i < 10; i++) {
      assert.equal(wrr.next(), 'A');
    }
  });

  it('distributes proportionally to weights', () => {
    const wrr = new WeightedRoundRobin();
    wrr.addNode({ id: 'A', weight: 3 });
    wrr.addNode({ id: 'B', weight: 1 });
    const dist = wrr.distribution(1000);
    const countA = dist.get('A') ?? 0;
    const countB = dist.get('B') ?? 0;
    // A should be ~3x B
    assert.ok(countA > countB * 2, `A(${countA}) should dominate B(${countB})`);
  });

  it('removeNode stops routing to that node', () => {
    const wrr = new WeightedRoundRobin();
    wrr.addNode({ id: 'A', weight: 1 });
    wrr.addNode({ id: 'B', weight: 1 });
    wrr.removeNode('A');
    for (let i = 0; i < 5; i++) {
      assert.equal(wrr.next(), 'B');
    }
  });

  it('throws for non-positive weight', () => {
    const wrr = new WeightedRoundRobin();
    assert.throws(() => wrr.addNode({ id: 'X', weight: 0 }));
  });

  it('getNodes returns current nodes', () => {
    const wrr = new WeightedRoundRobin();
    wrr.addNode({ id: 'n1', weight: 2 });
    wrr.addNode({ id: 'n2', weight: 3 });
    assert.equal(wrr.getNodes().length, 2);
  });
});
