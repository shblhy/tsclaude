import { describe, it } from 'node:test';
import assert from 'node:assert';
import { ConsistentHash } from '../../src/infra/consistent_hash.js';

describe('ConsistentHash', () => {
  it('should add and get nodes', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');

    const node = ch.getNode('key1');
    assert.ok(['node1', 'node2'].includes(node!));
  });

  it('should distribute keys evenly', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');
    ch.addNode('node3');

    const distribution = new Map<string, number>();
    for (let i = 0; i < 1000; i++) {
      const node = ch.getNode(`key${i}`)!;
      distribution.set(node, (distribution.get(node) || 0) + 1);
    }

    assert.ok(distribution.size >= 2);
    for (const count of distribution.values()) {
      assert.ok(count > 0);
    }
  });

  it('should handle node removal', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');
    ch.addNode('node2');
    ch.addNode('node3');

    const keysBefore = new Map<string, string>();
    for (let i = 0; i < 100; i++) {
      keysBefore.set(`key${i}`, ch.getNode(`key${i}`)!);
    }

    ch.removeNode('node2');

    let moved = 0;
    for (let i = 0; i < 100; i++) {
      const key = `key${i}`;
      const newNode = ch.getNode(key)!;
      if (keysBefore.get(key) === 'node2') {
        assert.ok(['node1', 'node3'].includes(newNode));
        moved++;
      } else {
        assert.strictEqual(newNode, keysBefore.get(key));
      }
    }

    assert.ok(moved > 0);
  });

  it('should return null for empty ring', () => {
    const ch = new ConsistentHash<string>();
    assert.strictEqual(ch.getNode('key1'), null);
  });

  it('should handle single node', () => {
    const ch = new ConsistentHash<string>();
    ch.addNode('node1');

    assert.strictEqual(ch.getNode('key1'), 'node1');
    assert.strictEqual(ch.getNode('key2'), 'node1');
  });
});
