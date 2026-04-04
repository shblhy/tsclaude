import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { polyaCount, cycleIndex } from './polya_enumeration.js';

describe('PolyaEnumeration', () => {
  it('counts colorings of square corners with 3 colors under rotation', () => {
    // Rotation group of square: 4 rotations (0°,90°,180°,270°)
    // Cycle index: (1/4)(a1^4 + a2^2 + a4 + a4) but simplified for 4 corners
    // With 3 colors: (3^4 + 3^2 + 3 + 3)/4 = (81+9+3+3)/4 = 96/4 = 24
    const squareRotations = [
      [1, 2, 3, 4], // identity: 4 fixed points
      [2, 3, 4, 1], // 90° rotation
      [3, 4, 1, 2], // 180° rotation
      [4, 1, 2, 3], // 270° rotation
    ];
    assert.equal(polyaCount(squareRotations, 3), 24);
  });

  it('counts necklaces of 3 beads with 2 colors', () => {
    // Cyclic group C3: identity (3 cycles), two 3-cycles
    // (2^3 + 2 + 2)/3 = (8+2+2)/3 = 4
    const c3 = [
      [1, 2, 3], // identity
      [2, 3, 1], // rotation
      [3, 1, 2], // rotation
    ];
    assert.equal(polyaCount(c3, 2), 4);
  });

  it('counts cycle index for identity permutation', () => {
    const identity = [[1, 2, 3]];
    const ci = cycleIndex(identity);
    // Identity on 3 elements: one cycle of length 1, one of 1, one of 1 = a1^3
    assert.deepEqual(ci, [{ exponents: [3], coeff: 1 }]);
  });

  it('handles single element', () => {
    const trivial = [[1]];
    assert.equal(polyaCount(trivial, 5), 5); // 5^1 / 1 = 5
  });
});
