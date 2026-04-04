import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { cityHash32, cityHash64, cityHash32Hex } from './city_hash_simple.js';

describe('CityHashSimple', () => {
  it('cityHash32 of empty string', () => {
    const h = cityHash32('');
    assert.ok(typeof h === 'number');
  });

  it('cityHash32 same input same output', () => {
    assert.equal(cityHash32('hello world'), cityHash32('hello world'));
  });

  it('cityHash32 different inputs differ', () => {
    assert.notEqual(cityHash32('abc'), cityHash32('def'));
  });

  it('cityHash32 returns 32-bit unsigned', () => {
    const h = cityHash32('test data');
    assert.ok(h >= 0 && h <= 0xFFFFFFFF);
  });

  it('cityHash32Hex produces 8-char hex', () => {
    const hex = cityHash32Hex('hello');
    assert.equal(hex.length, 8);
    assert.ok(/^[0-9a-f]{8}$/.test(hex));
  });

  it('cityHash64 returns bigint', () => {
    const h = cityHash64('hello world');
    assert.ok(typeof h === 'bigint');
    assert.ok(h >= 0n);
  });

  it('cityHash64 same input same output', () => {
    assert.equal(cityHash64('test'), cityHash64('test'));
  });

  it('cityHash64 different inputs differ', () => {
    assert.notEqual(cityHash64('abc'), cityHash64('xyz'));
  });

  it('handles short strings', () => {
    assert.equal(cityHash32('a'), cityHash32('a'));
    assert.notEqual(cityHash32('a'), cityHash32('b'));
  });
});
