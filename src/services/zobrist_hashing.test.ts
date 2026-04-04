import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ZobristHashing, ZobristSet } from './zobrist_hashing.js';

describe('ZobristHashing', () => {
  const zh = new ZobristHashing(8, 8, 6);

  it('empty board has hash 0', () => {
    const board = Array.from({ length: 8 }, () => new Array(8).fill(0));
    assert.equal(zh.hashBoard(board), 0n);
  });

  it('same board gives same hash', () => {
    const board = Array.from({ length: 8 }, () => new Array(8).fill(0));
    board[0][0] = 1;
    board[1][1] = 2;
    assert.equal(zh.hashBoard(board), zh.hashBoard(board));
  });

  it('different boards give different hashes', () => {
    const b1 = Array.from({ length: 8 }, () => new Array(8).fill(0));
    const b2 = Array.from({ length: 8 }, () => new Array(8).fill(0));
    b1[0][0] = 1;
    b2[0][0] = 2;
    assert.notEqual(zh.hashBoard(b1), zh.hashBoard(b2));
  });

  it('incremental update matches full recompute', () => {
    const board = Array.from({ length: 8 }, () => new Array(8).fill(0));
    board[3][4] = 1;
    const h1 = zh.hashBoard(board);
    // Toggle piece at (3,4): remove piece 1, add piece 2
    const h2 = zh.updateHash(h1, 3, 4, 1, 2);
    board[3][4] = 2;
    assert.equal(h2, zh.hashBoard(board));
  });

  it('placing and removing same piece gives original hash', () => {
    const board = Array.from({ length: 8 }, () => new Array(8).fill(0));
    const h0 = zh.hashBoard(board);
    let h = h0;
    h = zh.updateHash(h, 0, 0, 0, 3); // place piece 3
    h = zh.updateHash(h, 0, 0, 3, 0); // remove piece 3
    assert.equal(h, h0);
  });
});

describe('ZobristSet', () => {
  const zs = new ZobristSet();

  it('empty set has hash 0', () => {
    assert.equal(zs.hashSet([]), 0n);
  });

  it('same set gives same hash', () => {
    assert.equal(zs.hashSet(['a', 'b', 'c']), zs.hashSet(['a', 'b', 'c']));
  });

  it('toggle adds and removes element', () => {
    const h0 = 0n;
    const h1 = zs.toggle(h0, 'x');
    const h2 = zs.toggle(h1, 'x');
    assert.equal(h2, h0);
  });

  it('set order does not matter (XOR is commutative)', () => {
    const h1 = zs.hashSet(['a', 'b', 'c']);
    const h2 = zs.hashSet(['c', 'a', 'b']);
    assert.equal(h1, h2);
  });
});
