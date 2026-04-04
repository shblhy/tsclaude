import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigMerger } from './config_merger.ts';

describe('ConfigMerger', () => {
  it('merges two flat objects', () => {
    const merger = new ConfigMerger();
    const result = merger.merge({ a: 1 }, { b: 2 });
    assert.deepEqual(result, { a: 1, b: 2 });
  });

  it('later values override earlier for scalar fields', () => {
    const merger = new ConfigMerger();
    const result = merger.merge({ x: 1 }, { x: 2 });
    assert.deepEqual(result, { x: 2 });
  });

  it('deep merges nested objects', () => {
    const merger = new ConfigMerger();
    const base = { db: { host: 'localhost', port: 5432 } };
    const override = { db: { port: 5433, name: 'mydb' } };
    const result = merger.merge(base, override);
    assert.deepEqual(result, { db: { host: 'localhost', port: 5433, name: 'mydb' } });
  });

  it('merges multiple configs in order', () => {
    const merger = new ConfigMerger();
    const result = merger.mergeAll(
      { a: 1, b: 1 },
      { b: 2, c: 2 },
      { c: 3, d: 3 }
    );
    assert.deepEqual(result, { a: 1, b: 2, c: 3, d: 3 });
  });

  it('arrays are replaced not merged', () => {
    const merger = new ConfigMerger();
    const result = merger.merge({ tags: ['a', 'b'] }, { tags: ['c'] });
    assert.deepEqual(result, { tags: ['c'] });
  });

  it('does not mutate source objects', () => {
    const merger = new ConfigMerger();
    const base = { x: 1 };
    const override = { x: 2 };
    merger.merge(base, override);
    assert.equal(base.x, 1);
  });
});
