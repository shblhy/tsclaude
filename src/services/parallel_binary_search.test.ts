import { strict as assert } from 'assert';
import { test } from 'node:test';
import { parallelBinarySearch } from './parallel_binary_search.ts';

test('find values in sorted array', () => {
  const arr = [1, 3, 5, 7, 9, 11, 13];
  const targets = [5, 9, 1, 13];
  const queries = targets.map(() => ({ lo: 0, hi: arr.length - 1 }));
  const results = parallelBinarySearch(queries, (mid, qi) => arr[mid] >= targets[qi]);
  for (let i = 0; i < targets.length; i++) {
    assert.equal(arr[results[i]], targets[i]);
  }
});

test('single query', () => {
  const arr = [2, 4, 6, 8, 10];
  const results = parallelBinarySearch([{ lo: 0, hi: 4 }], (mid) => arr[mid] >= 6);
  assert.equal(arr[results[0]], 6);
});
