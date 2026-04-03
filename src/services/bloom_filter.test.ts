import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BloomFilter } from './bloom_filter.ts';

describe('BloomFilter', () => {
  it('returns false for items not added', () => {
    const bf = new BloomFilter(256, 3);
    assert.equal(bf.mightContain('hello'), false);
  });

  it('returns true after adding an item', () => {
    const bf = new BloomFilter(256, 3);
    bf.add('hello');
    assert.equal(bf.mightContain('hello'), true);
  });

  it('tracks item count', () => {
    const bf = new BloomFilter(256, 3);
    bf.add('a');
    bf.add('b');
    bf.add('c');
    assert.equal(bf.getItemCount(), 3);
  });

  it('getFillRate increases as items are added', () => {
    const bf = new BloomFilter(256, 3);
    const before = bf.getFillRate();
    bf.add('item1');
    bf.add('item2');
    assert.ok(bf.getFillRate() > before);
  });

  it('clear resets all bits and count', () => {
    const bf = new BloomFilter(256, 3);
    bf.add('hello');
    bf.clear();
    assert.equal(bf.mightContain('hello'), false);
    assert.equal(bf.getItemCount(), 0);
  });

  it('handles multiple items without false negatives', () => {
    const bf = new BloomFilter(1024, 4);
    const items = ['foo', 'bar', 'baz', 'qux', 'quux'];
    items.forEach(i => bf.add(i));
    items.forEach(i => assert.equal(bf.mightContain(i), true));
  });
});
