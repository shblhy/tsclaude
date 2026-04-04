import { strict as assert } from 'assert';
import { test } from 'node:test';
import { CountingBloomFilter } from './bloom_filter_counting.ts';

test('add and has', () => {
  const cbf = new CountingBloomFilter(100, 3);
  cbf.add('hello');
  assert.equal(cbf.has('hello'), true);
  assert.equal(cbf.has('world'), false);
});

test('remove works', () => {
  const cbf = new CountingBloomFilter(100, 3);
  cbf.add('hello');
  cbf.remove('hello');
  assert.equal(cbf.has('hello'), false);
});

test('count tracks additions', () => {
  const cbf = new CountingBloomFilter(200, 4);
  cbf.add('a');
  cbf.add('b');
  cbf.add('c');
  assert.equal(cbf.count, 3);
  cbf.remove('a');
  assert.equal(cbf.count, 2);
});

test('remove returns false for missing item', () => {
  const cbf = new CountingBloomFilter(100, 3);
  assert.equal(cbf.remove('missing'), false);
});
