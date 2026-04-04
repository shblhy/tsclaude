import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { arithmeticEncode, arithmeticDecode, buildFreqModel } from './arithmetic_coding.js';

describe('ArithmeticCoding', () => {
  it('builds frequency model from text', () => {
    const model = buildFreqModel('aab');
    assert.equal(model.get('a'), 2);
    assert.equal(model.get('b'), 1);
  });

  it('encodes a simple string', () => {
    const text = 'aab';
    const model = buildFreqModel(text);
    const value = arithmeticEncode(text, model);
    assert.ok(value >= 0 && value < 1);
  });

  it('round-trips encode/decode', () => {
    const text = 'hello';
    const model = buildFreqModel(text);
    const value = arithmeticEncode(text, model);
    const decoded = arithmeticDecode(value, model, text.length);
    assert.equal(decoded, text);
  });

  it('round-trips single character', () => {
    const text = 'a';
    const model = buildFreqModel(text);
    const value = arithmeticEncode(text, model);
    const decoded = arithmeticDecode(value, model, 1);
    assert.equal(decoded, 'a');
  });

  it('handles repeated characters', () => {
    const text = 'aaaa';
    const model = buildFreqModel(text);
    const value = arithmeticEncode(text, model);
    const decoded = arithmeticDecode(value, model, 4);
    assert.equal(decoded, 'aaaa');
  });
});
