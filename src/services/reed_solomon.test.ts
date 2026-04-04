import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rsEncode, rsDecode, gfMul } from './reed_solomon.js';

describe('ReedSolomon', () => {
  it('gfMul multiplies in GF(2^8)', () => {
    assert.equal(gfMul(0, 5), 0);
    assert.equal(gfMul(1, 7), 7);
    assert.equal(gfMul(2, 2), 4);
  });

  it('encodes data with parity symbols', () => {
    const data = [0x48, 0x65, 0x6c, 0x6c];
    const encoded = rsEncode(data, 4);
    assert.equal(encoded.length, data.length + 4);
  });

  it('decodes without errors', () => {
    const data = [0x10, 0x20, 0x30, 0x40];
    const encoded = rsEncode(data, 4);
    const decoded = rsDecode(encoded, 4);
    assert.deepEqual(decoded, data);
  });

  it('corrects single-bit error in parity region', () => {
    const data = [0xAA, 0xBB, 0xCC, 0xDD];
    const encoded = rsEncode(data, 4);
    encoded[5] ^= 0x01; // corrupt a parity byte
    const decoded = rsDecode(encoded, 4);
    assert.deepEqual(decoded, data);
  });

  it('handles empty data', () => {
    const encoded = rsEncode([], 2);
    assert.equal(encoded.length, 2);
  });
});
