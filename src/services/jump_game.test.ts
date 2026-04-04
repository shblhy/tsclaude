import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canJump, minJumps, maxReachableIndex } from './jump_game.js';

describe('canJump', () => {
  it('returns true when end is reachable', () => {
    assert.equal(canJump([2, 3, 1, 1, 4]), true);
  });

  it('returns false when end is not reachable', () => {
    assert.equal(canJump([3, 2, 1, 0, 4]), false);
  });

  it('handles single element', () => {
    assert.equal(canJump([0]), true);
  });

  it('handles all zeros except first', () => {
    assert.equal(canJump([1, 0, 0]), false);
  });
});

describe('minJumps', () => {
  it('returns minimum number of jumps', () => {
    assert.equal(minJumps([2, 3, 1, 1, 4]), 2);
  });

  it('returns 0 for single element', () => {
    assert.equal(minJumps([0]), 0);
  });

  it('returns correct jumps for simple array', () => {
    assert.equal(minJumps([1, 1, 1, 1]), 3);
  });

  it('returns -1 when unreachable', () => {
    assert.equal(minJumps([3, 2, 1, 0, 4]), -1);
  });
});

describe('maxReachableIndex', () => {
  it('returns max index reachable', () => {
    assert.equal(maxReachableIndex([3, 2, 1, 0, 4]), 3);
  });

  it('returns last index when all reachable', () => {
    const arr = [2, 3, 1, 1, 4];
    assert.equal(maxReachableIndex(arr), arr.length - 1);
  });
});
