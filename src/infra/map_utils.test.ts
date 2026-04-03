import { describe, it } from 'node:test';
import assert from 'node:assert';
import { mapValues, filterKeys, mergeMap, invertMap } from './map_utils';

describe('map_utils', () => {
  describe('mapValues', () => {
    it('should transform all values', () => {
      const map = new Map([['a', 1], ['b', 2]]);
      const result = mapValues(map, v => v * 2);

      assert.strictEqual(result.get('a'), 2);
      assert.strictEqual(result.get('b'), 4);
    });
  });

  describe('filterKeys', () => {
    it('should filter by key predicate', () => {
      const map = new Map([['a', 1], ['b', 2], ['c', 3]]);
      const result = filterKeys(map, k => k !== 'b');

      assert.strictEqual(result.size, 2);
      assert.strictEqual(result.has('a'), true);
      assert.strictEqual(result.has('b'), false);
      assert.strictEqual(result.has('c'), true);
    });
  });

  describe('mergeMap', () => {
    it('should merge two maps', () => {
      const map1 = new Map([['a', 1], ['b', 2]]);
      const map2 = new Map([['b', 3], ['c', 4]]);
      const result = mergeMap(map1, map2);

      assert.strictEqual(result.size, 3);
      assert.strictEqual(result.get('a'), 1);
      assert.strictEqual(result.get('b'), 3);
      assert.strictEqual(result.get('c'), 4);
    });
  });

  describe('invertMap', () => {
    it('should invert key-value pairs', () => {
      const map = new Map([['a', 1], ['b', 2]]);
      const result = invertMap(map);

      assert.strictEqual(result.get(1), 'a');
      assert.strictEqual(result.get(2), 'b');
    });
  });
});
