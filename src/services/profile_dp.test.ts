import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countDominoTilings, countMonomino } from './profile_dp.js';

describe('ProfileDP', () => {
  it('counts domino tilings of 2x2 grid', () => {
    // 2x2 grid can be tiled by 2 dominoes in 2 ways
    assert.equal(countDominoTilings(2, 2), 2);
  });

  it('counts domino tilings of 2x4 grid', () => {
    assert.equal(countDominoTilings(2, 4), 5);
  });

  it('counts domino tilings of 2x1 grid', () => {
    assert.equal(countDominoTilings(2, 1), 1);
  });

  it('counts domino tilings of 4x4 grid', () => {
    // Known: 36 tilings
    assert.equal(countDominoTilings(4, 4), 36);
  });

  it('odd area grid has 0 tilings', () => {
    // 3x3 has odd area (9), impossible to tile with dominoes
    assert.equal(countDominoTilings(3, 3), 0);
  });
});
