import { describe, it } from 'node:test';
import assert from 'node:assert';
import { KMP } from './kmp';

describe('KMP', () => {
  it('should find pattern in text', () => {
    const kmp = new KMP('ABABCABAB');
    const positions = kmp.search('ABABDABACDABABCABAB');

    assert.strictEqual(positions.length, 1);
    assert.strictEqual(positions[0], 10);
  });

  it('should find multiple occurrences', () => {
    const kmp = new KMP('AB');
    const positions = kmp.search('ABABAB');

    assert.strictEqual(positions.length, 3);
    assert.deepStrictEqual(positions, [0, 2, 4]);
  });

  it('should handle no match', () => {
    const kmp = new KMP('XYZ');
    const positions = kmp.search('ABCDEF');

    assert.strictEqual(positions.length, 0);
  });

  it('should handle pattern longer than text', () => {
    const kmp = new KMP('ABCDEF');
    const positions = kmp.search('ABC');

    assert.strictEqual(positions.length, 0);
  });

  it('should handle single character pattern', () => {
    const kmp = new KMP('A');
    const positions = kmp.search('BANANA');

    assert.strictEqual(positions.length, 3);
    assert.deepStrictEqual(positions, [1, 3, 5]);
  });

  it('should handle empty text', () => {
    const kmp = new KMP('ABC');
    const positions = kmp.search('');

    assert.strictEqual(positions.length, 0);
  });
});
