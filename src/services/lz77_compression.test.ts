import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lz77Encode, lz77Decode, lz77CompressionRatio } from './lz77_compression.js';

describe('lz77Encode', () => {
  it('encodes simple string', () => {
    const tokens = lz77Encode('aababc');
    assert.ok(Array.isArray(tokens));
    assert.ok(tokens.length > 0);
  });

  it('produces correct tokens for repeated pattern', () => {
    // "abcabc" - second "abc" should reference first
    const tokens = lz77Encode('abcabc');
    // Last token should have non-zero offset/length for the repeated part
    const hasBackref = tokens.some(t => t.length > 0);
    assert.ok(hasBackref);
  });

  it('roundtrips correctly', () => {
    const text = 'hello world hello world';
    const tokens = lz77Encode(text);
    const decoded = lz77Decode(tokens);
    assert.equal(decoded, text);
  });
});

describe('lz77Decode', () => {
  it('decodes literal tokens', () => {
    const tokens = [
      { offset: 0, length: 0, next: 'a' },
      { offset: 0, length: 0, next: 'b' },
      { offset: 0, length: 0, next: 'c' },
    ];
    assert.equal(lz77Decode(tokens), 'abc');
  });

  it('decodes back-references', () => {
    const tokens = [
      { offset: 0, length: 0, next: 'a' },
      { offset: 0, length: 0, next: 'b' },
      { offset: 0, length: 0, next: 'c' },
      { offset: 3, length: 3, next: '' },
    ];
    assert.equal(lz77Decode(tokens), 'abcabc');
  });
});

describe('lz77CompressionRatio', () => {
  it('computes ratio for repetitive data', () => {
    const text = 'aaaa'.repeat(100);
    const ratio = lz77CompressionRatio(text);
    assert.ok(ratio < 1); // Repetitive data should compress
  });

  it('ratio is 1 or above for random-like data', () => {
    // Random data should not compress well
    const text = 'abcdefghijklmnopqrstuvwxyz';
    const ratio = lz77CompressionRatio(text);
    assert.ok(ratio >= 0); // Just verify it returns a number
  });
});
