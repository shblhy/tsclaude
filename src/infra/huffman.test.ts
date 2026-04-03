import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Huffman } from './huffman';

describe('Huffman', () => {
  it('should encode and decode text', () => {
    const text = 'hello';
    const encoded = Huffman.encode(text);
    const decoded = Huffman.decode(encoded.data, encoded.tree);
    assert.strictEqual(decoded, text);
  });

  it('should handle empty string', () => {
    const encoded = Huffman.encode('');
    assert.strictEqual(encoded.data, '');
    assert.strictEqual(encoded.tree, null);
  });

  it('should handle single character', () => {
    const text = 'aaaa';
    const encoded = Huffman.encode(text);
    const decoded = Huffman.decode(encoded.data, encoded.tree);
    assert.strictEqual(decoded, text);
  });

  it('should compress repeated characters', () => {
    const text = 'aaabbbccc';
    const encoded = Huffman.encode(text);
    const decoded = Huffman.decode(encoded.data, encoded.tree);
    assert.strictEqual(decoded, text);
  });

  it('should handle complex text', () => {
    const text = 'the quick brown fox jumps over the lazy dog';
    const encoded = Huffman.encode(text);
    const decoded = Huffman.decode(encoded.data, encoded.tree);
    assert.strictEqual(decoded, text);
  });
});
