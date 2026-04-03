import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Limiter } from './limiter.js';

describe('Limiter', () => {
  it('should limit string length', () => {
    assert.strictEqual(Limiter.string('hello world', 5), 'hello');
  });

  it('should limit array length', () => {
    const result = Limiter.array([1, 2, 3, 4, 5], 3);
    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should limit number to range', () => {
    assert.strictEqual(Limiter.number(15, 0, 10), 10);
    assert.strictEqual(Limiter.number(-5, 0, 10), 0);
    assert.strictEqual(Limiter.number(5, 0, 10), 5);
  });

  it('should limit object keys', () => {
    const obj = { a: 1, b: 2, c: 3, d: 4 };
    const result = Limiter.objectKeys(obj, 2);
    assert.strictEqual(Object.keys(result).length, 2);
  });

  it('should limit decimal places', () => {
    assert.strictEqual(Limiter.decimal(3.14159, 2), 3.14);
  });

  it('should limit words', () => {
    assert.strictEqual(Limiter.words('hello world test', 2), 'hello world');
  });

  it('should limit with ellipsis', () => {
    assert.strictEqual(Limiter.ellipsis('hello world', 8), 'hello...');
  });
});
