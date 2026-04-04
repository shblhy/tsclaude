import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { aStarSearch } from './a_star_search.js';

describe('aStarSearch', () => {
  it('finds path in simple grid', () => {
    // 3x3 grid, (0,0) to (2,2)
    const result = aStarSearch(
      { row: 0, col: 0 },
      { row: 2, col: 2 },
      3, 3,
      new Set()
    );
    assert.ok(result !== null);
    assert.deepEqual(result[0], { row: 0, col: 0 });
    assert.deepEqual(result[result.length - 1], { row: 2, col: 2 });
  });

  it('returns null when path blocked', () => {
    // Block all paths in a 3x3 grid
    const blocked = new Set(['0,1', '1,0', '1,1', '1,2', '2,1']);
    const result = aStarSearch(
      { row: 0, col: 0 },
      { row: 2, col: 2 },
      3, 3,
      blocked
    );
    assert.equal(result, null);
  });

  it('returns single node path when start equals goal', () => {
    const result = aStarSearch(
      { row: 1, col: 1 },
      { row: 1, col: 1 },
      3, 3,
      new Set()
    );
    assert.ok(result !== null);
    assert.equal(result.length, 1);
    assert.deepEqual(result[0], { row: 1, col: 1 });
  });

  it('navigates around obstacle', () => {
    // Block middle of 3x3, force path around
    const blocked = new Set(['1,1']);
    const result = aStarSearch(
      { row: 0, col: 0 },
      { row: 2, col: 2 },
      3, 3,
      blocked
    );
    assert.ok(result !== null);
    const inPath = result.some(n => n.row === 1 && n.col === 1);
    assert.equal(inPath, false);
  });

  it('finds shortest path length', () => {
    const result = aStarSearch(
      { row: 0, col: 0 },
      { row: 0, col: 4 },
      1, 5,
      new Set()
    );
    assert.ok(result !== null);
    assert.equal(result.length, 5);
  });
});
