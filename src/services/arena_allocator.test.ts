import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ArenaAllocator } from './arena_allocator.js';

describe('ArenaAllocator', () => {
  it('should allocate objects and track count', () => {
    const arena = new ArenaAllocator();
    const a = arena.alloc({ x: 1 });
    const b = arena.alloc({ x: 2 });
    assert.equal(a.x, 1);
    assert.equal(b.x, 2);
    assert.equal(arena.count(), 2);
  });

  it('should reset all allocations', () => {
    const arena = new ArenaAllocator();
    arena.alloc({ name: 'node1' });
    arena.alloc({ name: 'node2' });
    assert.equal(arena.count(), 2);
    arena.reset();
    assert.equal(arena.count(), 0);
  });

  it('should support bulk allocation', () => {
    const arena = new ArenaAllocator();
    const nodes = arena.allocMany([{ v: 1 }, { v: 2 }, { v: 3 }]);
    assert.equal(nodes.length, 3);
    assert.equal(nodes[0].v, 1);
    assert.equal(nodes[2].v, 3);
    assert.equal(arena.count(), 3);
  });

  it('should measure total bytes used (estimate)', () => {
    const arena = new ArenaAllocator();
    arena.alloc('hello');
    assert.ok(arena.bytesUsed() > 0);
  });

  it('should iterate over allocated objects', () => {
    const arena = new ArenaAllocator();
    arena.alloc(1);
    arena.alloc(2);
    arena.alloc(3);
    const values: number[] = [];
    for (const v of arena) values.push(v as number);
    assert.deepEqual(values, [1, 2, 3]);
  });

  it('should preserve references after allocation', () => {
    const arena = new ArenaAllocator();
    const obj = { count: 0 };
    const ref = arena.alloc(obj);
    ref.count = 42;
    assert.equal(obj.count, 42); // same reference
  });
});
