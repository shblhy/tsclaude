import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bwtEncode, bwtDecode } from './burrows_wheeler_transform.js';

describe('BurrowsWheelerTransform', () => {
  it('encodes banana', () => {
    const { output, index } = bwtEncode('banana$');
    assert.equal(output, 'annb$aa');
    assert.equal(index, 4);
  });

  it('decodes back to original', () => {
    const { output, index } = bwtEncode('banana$');
    const original = bwtDecode(output, index);
    assert.equal(original, 'banana$');
  });

  it('round-trips arbitrary string', () => {
    const text = 'abracadabra$';
    const { output, index } = bwtEncode(text);
    const decoded = bwtDecode(output, index);
    assert.equal(decoded, text);
  });

  it('handles single character', () => {
    const { output, index } = bwtEncode('a$');
    const decoded = bwtDecode(output, index);
    assert.equal(decoded, 'a$');
  });

  it('output length equals input length', () => {
    const text = 'mississippi$';
    const { output } = bwtEncode(text);
    assert.equal(output.length, text.length);
  });
});
