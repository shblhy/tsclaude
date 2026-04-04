import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hammingEncode, hammingDecode, hammingDetect } from './hamming_code.js';

describe('HammingCode', () => {
  it('encodes 4-bit data with 3 parity bits', () => {
    const encoded = hammingEncode([1, 0, 1, 1]);
    assert.equal(encoded.length, 7);
  });

  it('decodes without error', () => {
    const encoded = hammingEncode([1, 0, 1, 1]);
    const result = hammingDecode(encoded);
    assert.deepEqual(result.data, [1, 0, 1, 1]);
    assert.equal(result.errorPosition, 0);
  });

  it('corrects single-bit error', () => {
    const encoded = hammingEncode([1, 0, 1, 1]);
    encoded[2] ^= 1; // flip bit
    const result = hammingDecode(encoded);
    assert.deepEqual(result.data, [1, 0, 1, 1]);
    assert.notEqual(result.errorPosition, 0);
  });

  it('detects error position', () => {
    const encoded = hammingEncode([1, 1, 0, 0]);
    encoded[4] ^= 1;
    const pos = hammingDetect(encoded);
    assert.equal(pos, 5);
  });

  it('encodes all zeros', () => {
    const encoded = hammingEncode([0, 0, 0, 0]);
    assert.ok(encoded.every(b => b === 0));
  });
});
