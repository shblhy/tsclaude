import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lcsMatrix, lcsLength, lcsString } from './lcs_matrix.js';

describe('lcsMatrix', () => {
  describe('lcsLength', () => {
    it('returns 0 for empty strings', () => {
      assert.equal(lcsLength('', ''), 0);
      assert.equal(lcsLength('abc', ''), 0);
      assert.equal(lcsLength('', 'abc'), 0);
    });

    it('returns correct length for simple strings', () => {
      assert.equal(lcsLength('abcde', 'ace'), 3);
    });

    it('handles identical strings', () => {
      assert.equal(lcsLength('abc', 'abc'), 3);
    });

    it('handles no common chars', () => {
      assert.equal(lcsLength('abc', 'xyz'), 0);
    });

    it('classic example', () => {
      assert.equal(lcsLength('AGGTAB', 'GXTXAYB'), 4);
    });
  });

  describe('lcsString', () => {
    it('returns actual LCS string', () => {
      assert.equal(lcsString('abcde', 'ace'), 'ace');
    });

    it('handles empty input', () => {
      assert.equal(lcsString('', 'abc'), '');
    });

    it('returns one of valid LCS for ties', () => {
      const result = lcsString('AGGTAB', 'GXTXAYB');
      assert.equal(result.length, 4);
    });
  });

  describe('lcsMatrix full DP table', () => {
    it('returns correct DP table dimensions', () => {
      const table = lcsMatrix('abc', 'ac');
      assert.equal(table.length, 4); // m+1
      assert.equal(table[0].length, 3); // n+1
    });

    it('last cell equals LCS length', () => {
      const table = lcsMatrix('abcde', 'ace');
      assert.equal(table[5][3], 3);
    });
  });
});
