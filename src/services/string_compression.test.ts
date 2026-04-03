import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rleEncode, rleDecode, base62Encode, base62Decode, charFrequency } from './string_compression.ts';

describe('RLE', () => {
  it('encodes repeated characters', () => {
    assert.equal(rleEncode('aaabbc'), '3a2b1c');
  });

  it('no compression for no repeats', () => {
    assert.equal(rleEncode('abc'), '1a1b1c');
  });

  it('empty string', () => {
    assert.equal(rleEncode(''), '');
  });

  it('decodes back to original', () => {
    assert.equal(rleDecode('3a2b1c'), 'aaabbc');
  });

  it('round-trip encode/decode', () => {
    const original = 'aaabbbcccc';
    assert.equal(rleDecode(rleEncode(original)), original);
  });
});

describe('Base62', () => {
  it('encodes 0', () => {
    assert.equal(base62Encode(0), '0');
  });

  it('encodes and decodes round-trip', () => {
    const nums = [1, 61, 62, 1000, 99999];
    for (const n of nums) {
      assert.equal(base62Decode(base62Encode(n)), n);
    }
  });

  it('throws for negative numbers', () => {
    assert.throws(() => base62Encode(-1));
  });

  it('throws for invalid chars', () => {
    assert.throws(() => base62Decode('!'));
  });
});

describe('charFrequency', () => {
  it('counts character frequencies', () => {
    const freq = charFrequency('aabbc');
    assert.equal(freq.get('a'), 2);
    assert.equal(freq.get('b'), 2);
    assert.equal(freq.get('c'), 1);
  });

  it('empty string returns empty map', () => {
    assert.equal(charFrequency('').size, 0);
  });
});
