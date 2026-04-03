import { describe, it } from 'node:test';
import assert from 'node:assert';
import { Identity } from './identity.js';

describe('Identity', () => {
  it('should create identity', () => {
    const identity = Identity.of(42);
    assert.strictEqual(identity.value(), 42);
  });

  it('should map value', () => {
    const identity = Identity.of(21).map(x => x * 2);
    assert.strictEqual(identity.value(), 42);
  });

  it('should flat map identity', () => {
    const identity = Identity.of(21).flatMap(x => Identity.of(x * 2));
    assert.strictEqual(identity.value(), 42);
  });

  it('should apply function', () => {
    const fn = Identity.of((x: number) => x * 2);
    const value = Identity.of(21);
    assert.strictEqual(value.ap(fn).value(), 42);
  });

  it('should chain multiple operations', () => {
    const result = Identity.of(5)
      .map(x => x + 1)
      .flatMap(x => Identity.of(x * 2))
      .map(x => x - 3)
      .value();
    assert.strictEqual(result, 9);
  });

  it('should extract value', () => {
    const identity = Identity.of(42);
    assert.strictEqual(identity.extract(), 42);
  });
});
