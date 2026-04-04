import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { chineseRemainderTheorem, extendedGcd } from './chinese_remainder_theorem.js';

test('extendedGcd: basic case', () => {
  const { g, x, y } = extendedGcd(3, 5);
  assert.strictEqual(g, 1);
  assert.strictEqual(3 * x + 5 * y, 1);
});

test('extendedGcd: gcd(12, 8) = 4', () => {
  const { g, x, y } = extendedGcd(12, 8);
  assert.strictEqual(g, 4);
  assert.strictEqual(12 * x + 8 * y, 4);
});

test('chineseRemainderTheorem: x=2mod3 and x=3mod5', () => {
  // x ≡ 2 (mod 3), x ≡ 3 (mod 5) => x ≡ 8 (mod 15)
  const result = chineseRemainderTheorem([2, 3], [3, 5]);
  assert.ok(result !== null);
  assert.strictEqual(result! % 3n, 2n);
  assert.strictEqual(result! % 5n, 3n);
});

test('chineseRemainderTheorem: x=0mod2 and x=0mod3', () => {
  // x ≡ 0 (mod 2), x ≡ 0 (mod 3) => x ≡ 0 (mod 6)
  const result = chineseRemainderTheorem([0, 0], [2, 3]);
  assert.ok(result !== null);
  assert.strictEqual(result! % 6n, 0n);
});

test('chineseRemainderTheorem: three congruences', () => {
  // x≡1(mod2), x≡2(mod3), x≡3(mod5) => x≡23(mod30)
  const result = chineseRemainderTheorem([1, 2, 3], [2, 3, 5]);
  assert.ok(result !== null);
  assert.strictEqual(result! % 2n, 1n);
  assert.strictEqual(result! % 3n, 2n);
  assert.strictEqual(result! % 5n, 3n);
});

test('chineseRemainderTheorem: incompatible returns null', () => {
  // x≡1(mod4) and x≡0(mod2) -> no solution (since 1 mod 2 ≠ 0)
  const result = chineseRemainderTheorem([1, 0], [4, 2]);
  assert.strictEqual(result, null);
});
