import { describe, it, expect, vi } from 'vitest';
import { ShortcutRegistry } from './shortcut_registry';

describe('ShortcutRegistry', () => {
  describe('register/trigger', () => {
    it('triggers-registered', () => {
      const r = new ShortcutRegistry();
      const fn = vi.fn();
      r.register({ key: 'ctrl+c', description: 'copy', handler: fn });
      const result = r.trigger('ctrl+c');
      expect(result.handled).toBe(true);
      expect(fn).toHaveBeenCalledOnce();
    });
    it('not-found-handled-false', () => {
      const r = new ShortcutRegistry();
      const result = r.trigger('ctrl+z');
      expect(result.handled).toBe(false);
    });
    it('case-insensitive', () => {
      const r = new ShortcutRegistry();
      const fn = vi.fn();
      r.register({ key: 'CTRL+C', description: 'd', handler: fn });
      expect(r.trigger('ctrl+c').handled).toBe(true);
    });
    it('overwrite-same-key', () => {
      const r = new ShortcutRegistry();
      const fn1 = vi.fn();
      const fn2 = vi.fn();
      r.register({ key: 'ctrl+c', description: 'd', handler: fn1 });
      r.register({ key: 'ctrl+c', description: 'd', handler: fn2 });
      r.trigger('ctrl+c');
      expect(fn1).not.toHaveBeenCalled();
      expect(fn2).toHaveBeenCalledOnce();
    });
  });

  describe('error-handling', () => {
    it('captures-error-in-result', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+e', description: 'err', handler: () => { throw new Error('oops'); } });
      const result = r.trigger('ctrl+e');
      expect(result.handled).toBe(true);
      expect(result.error?.message).toBe('oops');
    });
    it('non-error-wrapped', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+e', description: 'err', handler: () => { throw 'string-error'; } });
      const result = r.trigger('ctrl+e');
      expect(result.error).toBeInstanceOf(Error);
    });
  });

  describe('unregister', () => {
    it('unregistered-not-found', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+x', description: 'd', handler: () => {} });
      r.unregister('ctrl+x');
      expect(r.trigger('ctrl+x').handled).toBe(false);
    });
  });

  describe('setDisabled', () => {
    it('disabled-not-handled', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+d', description: 'd', handler: () => {} });
      r.setDisabled('ctrl+d', true);
      expect(r.trigger('ctrl+d').handled).toBe(false);
    });
    it('re-enable-works', () => {
      const r = new ShortcutRegistry();
      const fn = vi.fn();
      r.register({ key: 'ctrl+d', description: 'd', handler: fn });
      r.setDisabled('ctrl+d', true);
      r.setDisabled('ctrl+d', false);
      r.trigger('ctrl+d');
      expect(fn).toHaveBeenCalled();
    });
    it('disabled-via-register-option', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+q', description: 'd', handler: () => {}, disabled: true });
      expect(r.trigger('ctrl+q').handled).toBe(false);
    });
  });

  describe('getAll', () => {
    it('empty-initially', () => {
      expect(new ShortcutRegistry().getAll()).toEqual([]);
    });
    it('returns-all-registered', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+a', description: 'a', handler: () => {} });
      r.register({ key: 'ctrl+b', description: 'b', handler: () => {} });
      expect(r.getAll().length).toBe(2);
    });
  });

  describe('search', () => {
    it('finds-by-description', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+c', description: 'copy text', handler: () => {} });
      r.register({ key: 'ctrl+v', description: 'paste text', handler: () => {} });
      const results = r.search('copy');
      expect(results.length).toBe(1);
      expect(results[0].description).toBe('copy text');
    });
    it('case-insensitive-search', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+c', description: 'Copy', handler: () => {} });
      expect(r.search('copy').length).toBe(1);
    });
    it('no-match-empty', () => {
      const r = new ShortcutRegistry();
      r.register({ key: 'ctrl+c', description: 'copy', handler: () => {} });
      expect(r.search('xyz').length).toBe(0);
    });
  });
});
