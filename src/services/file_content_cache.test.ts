/**
 * Tests for FileContentCache
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FileContentCache } from './file_content_cache.js';

describe('FileContentCache', () => {
  describe('set/get', () => {
    it('stores and retrieves content', () => {
      const c = new FileContentCache();
      c.set('/tmp/file.txt', 'content');
      assert.equal(c.get('/tmp/file.txt'), 'content');
    });
    it('returns undefined for missing path', () => {
      const c = new FileContentCache();
      assert.equal(c.get('/tmp/missing.txt'), undefined);
    });
    it('overwrites existing content', () => {
      const c = new FileContentCache();
      c.set('/tmp/f', 'old');
      c.set('/tmp/f', 'new');
      assert.equal(c.get('/tmp/f'), 'new');
    });
  });

  describe('has', () => {
    it('returns false when not cached', () => {
      const c = new FileContentCache();
      assert.equal(c.has('/tmp/f'), false);
    });
    it('returns true after set', () => {
      const c = new FileContentCache();
      c.set('/tmp/f', 'x');
      assert.equal(c.has('/tmp/f'), true);
    });
    it('returns false after delete', () => {
      const c = new FileContentCache();
      c.set('/tmp/f', 'x');
      c.delete('/tmp/f');
      assert.equal(c.has('/tmp/f'), false);
    });
  });

  describe('delete', () => {
    it('removes entry', () => {
      const c = new FileContentCache();
      c.set('/tmp/f', 'x');
      c.delete('/tmp/f');
      assert.equal(c.get('/tmp/f'), undefined);
    });
    it('noop for unknown path', () => {
      const c = new FileContentCache();
      assert.doesNotThrow(() => c.delete('/tmp/unknown'));
    });
  });

  describe('invalidateByPrefix', () => {
    it('removes all paths with matching prefix', () => {
      const c = new FileContentCache();
      c.set('/src/a.ts', 'a');
      c.set('/src/b.ts', 'b');
      c.set('/test/c.ts', 'c');
      c.invalidateByPrefix('/src');
      assert.equal(c.has('/src/a.ts'), false);
      assert.equal(c.has('/src/b.ts'), false);
      assert.equal(c.has('/test/c.ts'), true);
    });
    it('does nothing when no match', () => {
      const c = new FileContentCache();
      c.set('/a.ts', 'a');
      c.invalidateByPrefix('/b');
      assert.equal(c.has('/a.ts'), true);
    });
  });

  describe('size/clear', () => {
    it('returns 0 initially', () => {
      const c = new FileContentCache();
      assert.equal(c.size(), 0);
    });
    it('increases with set', () => {
      const c = new FileContentCache();
      c.set('/a', 'a');
      c.set('/b', 'b');
      assert.equal(c.size(), 2);
    });
    it('clear empties cache', () => {
      const c = new FileContentCache();
      c.set('/a', 'a');
      c.clear();
      assert.equal(c.size(), 0);
    });
  });
});
