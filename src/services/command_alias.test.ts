import { describe, it, expect } from 'vitest';
import { CommandAliasRegistry, DEFAULT_ALIASES } from './command_alias';

describe('CommandAliasRegistry', () => {
  describe('set/resolve', () => {
    it('set-and-resolve', () => {
      const r = new CommandAliasRegistry();
      r.set('r', '/read');
      expect(r.resolve('r')).toBe('/read');
    });
    it('case-insensitive', () => {
      const r = new CommandAliasRegistry();
      r.set('R', '/read');
      expect(r.resolve('r')).toBe('/read');
    });
    it('unknown-returns-undefined', () => {
      const r = new CommandAliasRegistry();
      expect(r.resolve('unknown')).toBeUndefined();
    });
    it('overwrite-same-alias', () => {
      const r = new CommandAliasRegistry();
      r.set('x', '/old');
      r.set('x', '/new');
      expect(r.resolve('x')).toBe('/new');
    });
  });

  describe('has', () => {
    it('true-when-exists', () => {
      const r = new CommandAliasRegistry();
      r.set('a', '/cmd');
      expect(r.has('a')).toBe(true);
    });
    it('false-when-absent', () => {
      const r = new CommandAliasRegistry();
      expect(r.has('a')).toBe(false);
    });
  });

  describe('remove', () => {
    it('removes-existing', () => {
      const r = new CommandAliasRegistry();
      r.set('a', '/cmd');
      expect(r.remove('a')).toBe(true);
      expect(r.has('a')).toBe(false);
    });
    it('returns-false-for-absent', () => {
      const r = new CommandAliasRegistry();
      expect(r.remove('z')).toBe(false);
    });
  });

  describe('list', () => {
    it('empty-initially', () => {
      const r = new CommandAliasRegistry();
      expect(r.list()).toEqual([]);
    });
    it('sorted-by-alias', () => {
      const r = new CommandAliasRegistry();
      r.set('z', '/z');
      r.set('a', '/a');
      const list = r.list();
      expect(list[0].alias).toBe('a');
      expect(list[1].alias).toBe('z');
    });
    it('includes-alias-and-command', () => {
      const r = new CommandAliasRegistry();
      r.set('q', '/quit');
      const list = r.list();
      expect(list[0]).toEqual({ alias: 'q', command: '/quit' });
    });
  });

  describe('expandInput', () => {
    it('non-slash-input-unchanged', () => {
      const r = new CommandAliasRegistry();
      r.set('hello', '/hello');
      expect(r.expandInput('hello')).toBe('hello');
    });
    it('slash-only-unchanged', () => {
      const r = new CommandAliasRegistry();
      expect(r.expandInput('/')).toBe('/');
    });
    it('expands-known-alias', () => {
      const r = new CommandAliasRegistry();
      r.set('r', '/read');
      expect(r.expandInput('/r')).toBe('/read');
    });
    it('preserves-args', () => {
      const r = new CommandAliasRegistry();
      r.set('r', '/read');
      expect(r.expandInput('/r file.txt')).toBe('/read file.txt');
    });
    it('unknown-alias-unchanged', () => {
      const r = new CommandAliasRegistry();
      expect(r.expandInput('/unknown')).toBe('/unknown');
    });
  });

  describe('toJSON/fromJSON', () => {
    it('roundtrip', () => {
      const r = new CommandAliasRegistry();
      r.set('a', '/cmd-a');
      r.set('b', '/cmd-b');
      const json = r.toJSON();
      const restored = CommandAliasRegistry.fromJSON(json);
      expect(restored.resolve('a')).toBe('/cmd-a');
      expect(restored.resolve('b')).toBe('/cmd-b');
    });
    it('fromJSON-invalid-input', () => {
      const r = CommandAliasRegistry.fromJSON(null);
      expect(r.list()).toEqual([]);
    });
  });

  describe('withDefaults', () => {
    it('includes-default-aliases', () => {
      const r = CommandAliasRegistry.withDefaults();
      for (const alias of Object.keys(DEFAULT_ALIASES)) {
        expect(r.has(alias)).toBe(true);
      }
    });
  });

  describe('formatList', () => {
    it('empty-message', () => {
      const r = new CommandAliasRegistry();
      expect(r.formatList()).toContain('暂无');
    });
    it('shows-alias-arrow-command', () => {
      const r = new CommandAliasRegistry();
      r.set('q', '/quit');
      expect(r.formatList()).toContain('/q');
      expect(r.formatList()).toContain('/quit');
    });
  });
});
