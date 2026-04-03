import { describe, it, expect } from 'vitest';
import { SnippetManager } from './snippet_manager';

describe('SnippetManager', () => {
  describe('save/get', () => {
    it('save-and-get', () => {
      const m = new SnippetManager();
      m.save('hello', 'console.log("hi")');
      const s = m.get('hello');
      expect(s).not.toBeUndefined();
      expect(s!.code).toBe('console.log("hi")');
    });
    it('get-unknown-returns-undefined', () => {
      const m = new SnippetManager();
      expect(m.get('unknown')).toBeUndefined();
    });
    it('overwrite-same-name', () => {
      const m = new SnippetManager();
      m.save('x', 'old');
      m.save('x', 'new');
      expect(m.get('x')!.code).toBe('new');
    });
    it('stores-lang-and-tags', () => {
      const m = new SnippetManager();
      m.save('f', 'fn()', { lang: 'js', tags: ['util'] });
      const s = m.get('f');
      expect(s!.lang).toBe('js');
      expect(s!.tags).toEqual(['util']);
    });
    it('no-lang-undefined', () => {
      const m = new SnippetManager();
      m.save('f', 'fn()');
      expect(m.get('f')!.lang).toBeUndefined();
    });
  });

  describe('list', () => {
    it('empty-initially', () => {
      expect(new SnippetManager().list()).toEqual([]);
    });
    it('returns-all', () => {
      const m = new SnippetManager();
      m.save('a', 'code-a');
      m.save('b', 'code-b');
      expect(m.list().length).toBe(2);
    });
  });

  describe('remove', () => {
    it('removes-existing', () => {
      const m = new SnippetManager();
      m.save('a', 'code');
      expect(m.remove('a')).toBe(true);
      expect(m.get('a')).toBeUndefined();
    });
    it('returns-false-absent', () => {
      const m = new SnippetManager();
      expect(m.remove('missing')).toBe(false);
    });
  });

  describe('search', () => {
    it('by-name', () => {
      const m = new SnippetManager();
      m.save('hello-world', 'code');
      m.save('foo', 'code');
      expect(m.search('hello').length).toBe(1);
      expect(m.search('hello')[0].name).toBe('hello-world');
    });
    it('by-code', () => {
      const m = new SnippetManager();
      m.save('s', 'console.log("debug")');
      expect(m.search('debug').length).toBe(1);
    });
    it('case-insensitive', () => {
      const m = new SnippetManager();
      m.save('TEST', 'CODE');
      expect(m.search('test').length).toBe(1);
    });
    it('no-match-empty', () => {
      const m = new SnippetManager();
      m.save('a', 'b');
      expect(m.search('xyz').length).toBe(0);
    });
  });

  describe('filterByTag', () => {
    it('matches-tag', () => {
      const m = new SnippetManager();
      m.save('a', 'code', { tags: ['util'] });
      m.save('b', 'code', { tags: ['test'] });
      expect(m.filterByTag('util').length).toBe(1);
    });
    it('no-match-empty', () => {
      const m = new SnippetManager();
      m.save('a', 'code', { tags: ['util'] });
      expect(m.filterByTag('absent').length).toBe(0);
    });
  });

  describe('allTags', () => {
    it('sorted-unique-tags', () => {
      const m = new SnippetManager();
      m.save('a', '', { tags: ['z', 'a'] });
      m.save('b', '', { tags: ['a', 'm'] });
      expect(m.allTags()).toEqual(['a', 'm', 'z']);
    });
  });

  describe('toJSON/fromJSON', () => {
    it('roundtrip', () => {
      const m = new SnippetManager();
      m.save('s1', 'code1', { lang: 'ts' });
      const json = m.toJSON();
      const m2 = new SnippetManager();
      m2.fromJSON(json);
      expect(m2.get('s1')!.code).toBe('code1');
      expect(m2.get('s1')!.lang).toBe('ts');
    });
  });

  describe('formatList', () => {
    it('empty-message', () => {
      expect(new SnippetManager().formatList()).toContain('无');
    });
    it('shows-snippet-name', () => {
      const m = new SnippetManager();
      m.save('my-snippet', 'const x = 1');
      expect(m.formatList()).toContain('my-snippet');
    });
  });
});
