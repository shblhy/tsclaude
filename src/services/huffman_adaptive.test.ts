import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AdaptiveHuffman } from './huffman_adaptive.js';

describe('AdaptiveHuffman', () => {
  it('encodes a string to bits', () => {
    const ah = new AdaptiveHuffman();
    const bits = ah.encode('hello');
    assert.ok(bits.length > 0);
    assert.ok(bits.every(b => b === 0 || b === 1));
  });

  it('repeated chars use fewer bits after first occurrence', () => {
    const ah = new AdaptiveHuffman();
    // First 'a' needs NYT code + 8 bits
    const bits1 = ah.encodeSymbol(97);
    // Second 'a' should use shorter code
    const bits2 = ah.encodeSymbol(97);
    assert.ok(bits2.length <= bits1.length);
  });

  it('achieves compression on repetitive input', () => {
    const ah = new AdaptiveHuffman();
    const ratio = ah.compressionRatio('aaaaaaaaaa');
    assert.ok(ratio > 1, `Expected compression ratio > 1, got ${ratio}`);
  });

  it('encodes empty string', () => {
    const ah = new AdaptiveHuffman();
    const bits = ah.encode('');
    assert.deepEqual(bits, []);
  });

  it('different strings produce different encodings', () => {
    const ah1 = new AdaptiveHuffman();
    const ah2 = new AdaptiveHuffman();
    const b1 = ah1.encode('abc');
    const b2 = ah2.encode('xyz');
    assert.notDeepEqual(b1, b2);
  });

  it('encodes single character', () => {
    const ah = new AdaptiveHuffman();
    const bits = ah.encode('a');
    // NYT code (empty) + 8 raw bits for first occurrence
    assert.equal(bits.length, 8);
  });
});
