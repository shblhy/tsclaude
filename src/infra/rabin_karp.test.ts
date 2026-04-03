import { describe, it } from 'node:test';
import assert from 'node:assert';
import { RabinKarp } from './rabin_karp';

describe('RabinKarp', () => {
  it('should find pattern in text', () => {
    const rk = new RabinKarp('ABCD');
    const positions = rk.search('ABCABCDABCD');

    assert.strictEqual(positions.length, 2);
    assert.deepStrictEqual(positions, [3, 7]);
  });

  it('should find multiple occurrences', () => {
    const rk = new RabinKarp('AB');
    const positions = rk.search('ABABAB');

    assert.strictEqual(positions.length, 3);
    assert.deepStrictEqual(positions, [0, 2, 4]);
  });

  it('should handle no match', () => {
    const rk = new RabinKarp('XYZ');
    const positions = rk.search('ABCDEF');

    assert.strictEqual(positions.length, 0);
  });

  it('should handle single character', () => {
    const rk = new RabinKarp('A');
    const positions = rk.search('BANANA');

    assert.strictEqual(positions.length, 3);
    assert.deepStrictEqual(positions, [1, 3, 5]);
  });

  it('should handle pattern at end', () => {
    const rk = new RabinKarp('DEF');
    const positions = rk.search('ABCDEF');

    assert.strictEqual(positions.length, 1);
    assert.strictEqual(positions[0], 3);
  });
});
