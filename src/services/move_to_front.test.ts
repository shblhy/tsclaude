import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mtfEncode, mtfDecode } from './move_to_front.js';

describe('MoveToFront', () => {
  it('encodes sequence with alphabet', () => {
    const alphabet = ['a', 'b', 'c', 'd'];
    const encoded = mtfEncode(['a', 'b', 'c'], [...alphabet]);
    assert.deepEqual(encoded, [0, 1, 2]);
  });

  it('decodes back to original', () => {
    const alphabet = ['a', 'b', 'c', 'd'];
    const encoded = mtfEncode(['a', 'b', 'c'], [...alphabet]);
    const decoded = mtfDecode(encoded, [...alphabet]);
    assert.deepEqual(decoded, ['a', 'b', 'c']);
  });

  it('repeated symbol gives zeros', () => {
    const alphabet = ['a', 'b', 'c'];
    const encoded = mtfEncode(['b', 'b', 'b'], alphabet);
    assert.deepEqual(encoded, [1, 0, 0]);
  });

  it('round-trips complex sequence', () => {
    const alphabet = 'abcdefgh'.split('');
    const input = 'abacabad'.split('');
    const encoded = mtfEncode(input, [...alphabet]);
    const decoded = mtfDecode(encoded, [...alphabet]);
    assert.deepEqual(decoded, input);
  });

  it('handles single element', () => {
    const alphabet = ['x', 'y'];
    const encoded = mtfEncode(['y'], alphabet);
    assert.deepEqual(encoded, [1]);
  });
});
