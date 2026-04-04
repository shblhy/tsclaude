import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hammingDistance, hammingDistanceMatrix, nearestNeighborHamming, hammingWeight } from './hamming_distance_array.js';

describe('HammingDistanceArray', () => {
  it('computes hamming distance between two binary strings', () => {
    assert.equal(hammingDistance('1011101', '1001001'), 2);
    assert.equal(hammingDistance('0000', '1111'), 4);
    assert.equal(hammingDistance('abc', 'abc'), 0);
  });

  it('computes pairwise hamming distance matrix', () => {
    const words = ['000', '001', '010', '100'];
    const mat = hammingDistanceMatrix(words);
    assert.equal(mat[0][0], 0);
    assert.equal(mat[0][1], 1); // 000 vs 001
    assert.equal(mat[1][2], 2); // 001 vs 010
    assert.equal(mat[0][3], 1); // 000 vs 100
  });

  it('finds nearest neighbor by hamming distance', () => {
    const corpus = ['0000', '1100', '0011', '1111'];
    const nn = nearestNeighborHamming('0001', corpus);
    assert.equal(nn, '0000'); // distance 1
  });

  it('computes hamming weight (popcount)', () => {
    assert.equal(hammingWeight(0b10110110), 5);
    assert.equal(hammingWeight(0), 0);
    assert.equal(hammingWeight(0b11111111), 8);
  });
});
