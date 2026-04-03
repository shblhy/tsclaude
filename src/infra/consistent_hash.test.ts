import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ConsistentHash } from './consistent_hash';

describe('ConsistentHash', () => {
  it('should add and get node', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');

    const node = ch.getNode('key1');
    assert.strictEqual(node, 'node1');
  });

  it('should distribute keys across multiple nodes', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');
    ch.addNode('node3');

    const distribution = new Map<string, number>();
    for (let i = 0; i < 1000; i++) {
      const node = ch.getNode(`key${i}`);
      if (node) {
        distribution.set(node, (distribution.get(node) || 0) + 1);
      }
    }

    assert.ok(distribution.size >= 1);
    let total = 0;
    for (const count of distribution.values()) {
      total += count;
    }
    assert.strictEqual(total, 1000);
  });

  it('should handle node removal', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');

    const key = 'testkey';
    const before = ch.getNode(key);

    ch.removeNode('node1');
    const after = ch.getNode(key);

    assert.ok(after !== null);
    if (before === 'node1') {
      assert.strictEqual(after, 'node2');
    }
  });

  it('should return null for empty ring', () => {
    const ch = new ConsistentHash<string>();
    assert.strictEqual(ch.getNode('key'), null);
  });

  it('should handle duplicate node addition', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node1');

    const node = ch.getNode('key');
    assert.strictEqual(node, 'node1');
  });

  it('should maintain consistency after node changes', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');
    ch.addNode('node3');

    const mappings = new Map<string, string | null>();
    for (let i = 0; i < 100; i++) {
      const key = `key${i}`;
      mappings.set(key, ch.getNode(key));
    }

    ch.removeNode('node2');

    let changed = 0;
    for (const [key, oldNode] of mappings) {
      const newNode = ch.getNode(key);
      if (oldNode !== newNode) {
        changed++;
      }
    }

    assert.ok(changed < 50);
  });
});
