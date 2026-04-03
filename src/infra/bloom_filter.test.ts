import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BloomFilter } from './bloom_filter.js';

describe('BloomFilter', () => {
  it('should add items', () => {
    const filter = new BloomFilter(100);

    filter.add('hello');
    filter.add('world');

    assert.strictEqual(filter.contains('hello'), true);
    assert.strictEqual(filter.contains('world'), true);
  });

  it('should check contains', () => {
    const filter = new BloomFilter(100);

    filter.add('test');

    assert.strictEqual(filter.contains('test'), true);
    assert.strictEqual(filter.contains('missing'), false);
  });

  it('should handle multiple items', () => {
    const filter = new BloomFilter(100);

    filter.add('apple');
    filter.add('banana');
    filter.add('cherry');

    assert.strictEqual(filter.contains('apple'), true);
    assert.strictEqual(filter.contains('banana'), true);
    assert.strictEqual(filter.contains('cherry'), true);
  });

  it('should handle empty filter', () => {
    const filter = new BloomFilter(100);

    assert.strictEqual(filter.contains('anything'), false);
  });

  it('should handle duplicates', () => {
    const filter = new BloomFilter(100);

    filter.add('duplicate');
    filter.add('duplicate');

    assert.strictEqual(filter.contains('duplicate'), true);
  });
});
