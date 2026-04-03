import { describe, it } from 'node:test';
import assert from 'node:assert';
import { RunLength } from './run_length';

describe('RunLength', () => {
  it('should encode repeated characters', () => {
    const encoded = RunLength.encode('aaabbbccc');
    assert.strictEqual(encoded, '3a3b3c');
  });

  it('should decode encoded string', () => {
    const decoded = RunLength.decode('3a3b3c');
    assert.strictEqual(decoded, 'aaabbbccc');
  });

  it('should handle single characters', () => {
    const encoded = RunLength.encode('abc');
    assert.strictEqual(encoded, '1a1b1c');
  });

  it('should handle empty string', () => {
    assert.strictEqual(RunLength.encode(''), '');
    assert.strictEqual(RunLength.decode(''), '');
  });

  it('should handle long runs', () => {
    const text = 'a'.repeat(100);
    const encoded = RunLength.encode(text);
    assert.strictEqual(encoded, '100a');
    assert.strictEqual(RunLength.decode(encoded), text);
  });

  it('should roundtrip encode and decode', () => {
    const text = 'aaabbccccdddd';
    const encoded = RunLength.encode(text);
    const decoded = RunLength.decode(encoded);
    assert.strictEqual(decoded, text);
  });
});
