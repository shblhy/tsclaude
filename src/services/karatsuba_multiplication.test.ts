import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { karatsuba, karatsubaLarge } from './karatsuba_multiplication.js';

describe('karatsuba', () => {
  it('multiplies small numbers correctly', () => {
    assert.equal(karatsuba(3, 4), 12);
    assert.equal(karatsuba(12, 34), 408);
    assert.equal(karatsuba(0, 999), 0);
    assert.equal(karatsuba(1, 999), 999);
  });

  it('handles large numbers', () => {
    assert.equal(karatsuba(1234, 5678), 1234 * 5678);
    assert.equal(karatsuba(9999, 9999), 9999 * 9999);
  });

  it('handles edge cases', () => {
    assert.equal(karatsuba(0, 0), 0);
    assert.equal(karatsuba(1, 1), 1);
    assert.equal(karatsuba(100, 200), 20000);
  });
});

describe('karatsubaLarge', () => {
  it('multiplies bigint values', () => {
    assert.equal(karatsubaLarge(1234n, 5678n), 1234n * 5678n);
    assert.equal(karatsubaLarge(0n, 12345678901234567890n), 0n);
    assert.equal(karatsubaLarge(99999999n, 99999999n), 99999999n * 99999999n);
  });

  it('handles large bigints', () => {
    const a = 123456789012345678n;
    const b = 987654321098765432n;
    assert.equal(karatsubaLarge(a, b), a * b);
  });
});
