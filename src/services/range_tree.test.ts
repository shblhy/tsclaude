import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RangeTree2D } from './range_tree.js';

describe('RangeTree2D', () => {
  it('reports points in query rectangle', () => {
    const points: [number, number][] = [[1, 1], [2, 3], [4, 2], [5, 5], [3, 4]];
    const rt = new RangeTree2D(points);
    const result = rt.query(1, 4, 1, 4);
    assert.ok(result.some(([x, y]) => x === 1 && y === 1));
    assert.ok(result.some(([x, y]) => x === 2 && y === 3));
    assert.ok(result.some(([x, y]) => x === 3 && y === 4));
    assert.ok(result.some(([x, y]) => x === 4 && y === 2));
  });

  it('excludes points outside rectangle', () => {
    const points: [number, number][] = [[1, 1], [5, 5]];
    const rt = new RangeTree2D(points);
    const result = rt.query(2, 4, 2, 4);
    assert.equal(result.length, 0);
  });

  it('counts points in range', () => {
    const points: [number, number][] = [[1, 2], [3, 4], [5, 6], [2, 3]];
    const rt = new RangeTree2D(points);
    const result = rt.query(1, 3, 2, 4);
    assert.equal(result.length, 3); // [1,2], [2,3], [3,4]
  });

  it('handles single point', () => {
    const rt = new RangeTree2D([[7, 8]]);
    assert.deepEqual(rt.query(7, 7, 8, 8), [[7, 8]]);
    assert.deepEqual(rt.query(0, 6, 0, 7), []);
  });

  it('handles empty result', () => {
    const points: [number, number][] = [[1, 1], [2, 2]];
    const rt = new RangeTree2D(points);
    const result = rt.query(5, 10, 5, 10);
    assert.equal(result.length, 0);
  });
});
