import { describe, it, expect } from 'vitest';
import { treeify } from './treeify';

describe('treeify', () => {
  describe('empty', () => {
    it('empty-object', () => {
      expect(treeify({})).toBe('(empty)');
    });
  });

  describe('flat-object', () => {
    it('single-key-value', () => {
      const result = treeify({ name: 'Alice' });
      expect(result).toContain('name');
      expect(result).toContain('Alice');
    });
    it('multiple-keys', () => {
      const result = treeify({ a: 'x', b: 'y' });
      expect(result).toContain('a');
      expect(result).toContain('b');
    });
  });

  describe('nested', () => {
    it('nested-object', () => {
      const result = treeify({ src: { main: 'ts' } });
      expect(result).toContain('src');
      expect(result).toContain('main');
      expect(result).toContain('ts');
    });
    it('multi-level-nesting', () => {
      const result = treeify({ a: { b: { c: 'deep' } } });
      expect(result).toContain('a');
      expect(result).toContain('b');
      expect(result).toContain('c');
      expect(result).toContain('deep');
    });
  });

  describe('circular', () => {
    it('detects-circular', () => {
      const obj: any = { a: 'value' };
      obj.self = obj;
      const result = treeify(obj);
      expect(result).toContain('[Circular]');
    });
  });

  describe('options', () => {
    it('showValues-false-hides-values', () => {
      const result = treeify({ key: 'value' }, { showValues: false });
      expect(result).toContain('key');
      // value should not be shown as leaf text
      expect(result).not.toContain(': value');
    });
    it('hideFunctions-removes-function-keys', () => {
      const obj: any = { name: 'Alice', fn: () => {} };
      const result = treeify(obj, { hideFunctions: true });
      expect(result).toContain('name');
      expect(result).not.toContain('fn');
    });
  });

  describe('arrays', () => {
    it('array-shown-as-length', () => {
      const result = treeify({ items: ['a', 'b', 'c'] as any });
      expect(result).toContain('[Array(3)]');
    });
  });
});
