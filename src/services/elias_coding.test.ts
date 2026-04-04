import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eliasGammaEncode, eliasGammaDecode, eliasDeltaEncode, eliasDeltaDecode } from './elias_coding.js';

describe('EliasCoding', () => {
  it('Elias gamma encodes 1', () => {
    assert.equal(eliasGammaEncode(1), '1');
  });

  it('Elias gamma encodes 5', () => {
    assert.equal(eliasGammaEncode(5), '00101');
  });

  it('Elias gamma round-trips', () => {
    for (const n of [1, 2, 3, 7, 8, 15, 16, 100]) {
      assert.equal(eliasGammaDecode(eliasGammaEncode(n)), n);
    }
  });

  it('Elias delta encodes 1', () => {
    assert.equal(eliasDeltaEncode(1), '1');
  });

  it('Elias delta round-trips', () => {
    for (const n of [1, 2, 3, 7, 8, 15, 16, 100, 1000]) {
      assert.equal(eliasDeltaDecode(eliasDeltaEncode(n)), n);
    }
  });
});
