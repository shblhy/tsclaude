import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ReedSolomonSimple, gfMul, gfDiv, polyEval } from './reed_solomon_simple.js';

describe('ReedSolomonSimple', () => {
  const rs = new ReedSolomonSimple(4);

  it('encodes message with ECC symbols', () => {
    const msg = [0x48, 0x65, 0x6c, 0x6c, 0x6f]; // "Hello"
    const encoded = rs.encode(msg);
    assert.equal(encoded.length, msg.length + 4);
    // First part is original message
    assert.deepEqual(encoded.slice(0, msg.length), msg);
  });

  it('encoded codeword passes check', () => {
    const msg = [1, 2, 3, 4];
    const encoded = rs.encode(msg);
    assert.ok(rs.check(encoded));
  });

  it('corrupted codeword fails check', () => {
    const msg = [1, 2, 3, 4];
    const encoded = rs.encode(msg);
    encoded[0] ^= 0xff; // flip bits in first byte
    assert.ok(!rs.check(encoded));
  });

  it('GF multiplication is commutative', () => {
    assert.equal(gfMul(3, 7), gfMul(7, 3));
  });

  it('GF multiplication by 0 is 0', () => {
    assert.equal(gfMul(0, 255), 0);
    assert.equal(gfMul(100, 0), 0);
  });

  it('polyEval at 0 returns constant term', () => {
    // p = [5, 3, 1] = 5 + 3x + x^2, at x=0 => 5
    assert.equal(polyEval([5, 3, 1], 0), 5);
  });

  it('gfDiv is inverse of gfMul', () => {
    for (const a of [1, 2, 5, 100]) {
      for (const b of [1, 3, 7]) {
        assert.equal(gfDiv(gfMul(a, b), b), a);
      }
    }
  });
});
