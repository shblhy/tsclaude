import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LZ77 } from './lempel_ziv_77.js';

describe('LZ77', () => {
  const lz = new LZ77();

  it('encodes and decodes simple string', () => {
    const input = 'abcabc';
    const tokens = lz.compressString(input);
    const decoded = lz.decompressToString(tokens);
    assert.equal(decoded, input);
  });

  it('encodes repetitive string with back-references', () => {
    const input = 'aaaaaa';
    const tokens = lz.compressString(input);
    assert.ok(tokens.length < input.length);
  });

  it('roundtrips hello world', () => {
    const input = 'hello world hello world';
    const tokens = lz.compressString(input);
    assert.equal(lz.decompressToString(tokens), input);
  });

  it('handles single character', () => {
    const tokens = lz.compressString('a');
    assert.equal(lz.decompressToString(tokens), 'a');
  });

  it('encodes non-repetitive string', () => {
    const input = 'abcdefgh';
    const tokens = lz.compressString(input);
    assert.equal(lz.decompressToString(tokens), input);
  });

  it('back-reference reduces token count for repeated text', () => {
    const repeated = 'abcabcabcabc';
    const tokens = lz.compressString(repeated);
    assert.ok(tokens.length <= repeated.length / 2);
  });
});
