import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HashRing } from './hash_ring.ts';

describe('HashRing', () => {
  it('returns null when ring is empty', () => {
    const ring = new HashRing(10);
    assert.equal(ring.getNode('key1'), null);
  });

  it('routes to single node when only one added', () => {
    const ring = new HashRing(10);
    ring.addNode('nodeA');
    assert.equal(ring.getNode('any-key'), 'nodeA');
  });

  it('routes different keys to nodes', () => {
    const ring = new HashRing(100);
    ring.addNode('nodeA');
    ring.addNode('nodeB');
    ring.addNode('nodeC');
    const node = ring.getNode('some-key');
    assert.ok(['nodeA', 'nodeB', 'nodeC'].includes(node!));
  });

  it('consistently routes same key to same node', () => {
    const ring = new HashRing(100);
    ring.addNode('n1');
    ring.addNode('n2');
    ring.addNode('n3');
    const first = ring.getNode('consistent-key');
    const second = ring.getNode('consistent-key');
    assert.equal(first, second);
  });

  it('removes node from ring', () => {
    const ring = new HashRing(10);
    ring.addNode('nodeA');
    ring.addNode('nodeB');
    ring.removeNode('nodeA');
    assert.equal(ring.getNode('any-key'), 'nodeB');
  });

  it('getVirtualNodeCount returns replicas * nodes', () => {
    const ring = new HashRing(5);
    ring.addNode('n1');
    ring.addNode('n2');
    assert.equal(ring.getVirtualNodeCount(), 10);
  });

  it('getNodes returns unique nodes', () => {
    const ring = new HashRing(20);
    ring.addNode('alpha');
    ring.addNode('beta');
    const nodes = ring.getNodes().sort();
    assert.deepEqual(nodes, ['alpha', 'beta']);
  });
});
