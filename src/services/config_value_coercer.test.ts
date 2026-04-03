/**
 * Tests for ConfigValueCoercer
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigValueCoercer } from './config_value_coercer.js';

describe('ConfigValueCoercer', () => {
  describe('toBoolean', () => {
    it('converts "true" to true', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('true'), true);
    });
    it('converts "false" to false', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('false'), false);
    });
    it('converts "1" to true', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('1'), true);
    });
    it('converts "0" to false', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('0'), false);
    });
    it('is case-insensitive', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('TRUE'), true);
      assert.equal(c.toBoolean('FALSE'), false);
    });
    it('returns default for unknown value', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toBoolean('yes', false), false);
    });
  });

  describe('toNumber', () => {
    it('converts string number', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toNumber('42'), 42);
    });
    it('converts float', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toNumber('3.14'), 3.14);
    });
    it('returns default for NaN', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toNumber('not-a-number', 0), 0);
    });
    it('returns undefined for NaN when no default', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toNumber('abc'), undefined);
    });
  });

  describe('toArray', () => {
    it('splits by comma by default', () => {
      const c = new ConfigValueCoercer();
      assert.deepEqual(c.toArray('a,b,c'), ['a', 'b', 'c']);
    });
    it('trims whitespace from values', () => {
      const c = new ConfigValueCoercer();
      assert.deepEqual(c.toArray(' a , b , c '), ['a', 'b', 'c']);
    });
    it('uses custom separator', () => {
      const c = new ConfigValueCoercer();
      assert.deepEqual(c.toArray('a:b:c', ':'), ['a', 'b', 'c']);
    });
    it('filters empty strings', () => {
      const c = new ConfigValueCoercer();
      assert.deepEqual(c.toArray('a,,b'), ['a', 'b']);
    });
  });

  describe('toEnum', () => {
    it('returns value when in allowed list', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toEnum('medium', ['low', 'medium', 'high']), 'medium');
    });
    it('returns default when not in list', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toEnum('extreme', ['low', 'high'], 'low'), 'low');
    });
    it('returns undefined when not in list and no default', () => {
      const c = new ConfigValueCoercer();
      assert.equal(c.toEnum('x', ['a', 'b']), undefined);
    });
  });
});
