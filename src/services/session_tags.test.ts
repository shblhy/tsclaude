import { describe, it, expect } from 'vitest';
import { SessionTags, autoSuggestTags } from './session_tags';

describe('SessionTags', () => {
  describe('add/has', () => {
    it('add-and-has', () => {
      const t = new SessionTags();
      t.add('coding');
      expect(t.has('coding')).toBe(true);
    });
    it('case-insensitive', () => {
      const t = new SessionTags();
      t.add('CODING');
      expect(t.has('coding')).toBe(true);
    });
    it('whitespace-trimmed', () => {
      const t = new SessionTags();
      t.add('  coding  ');
      expect(t.has('coding')).toBe(true);
    });
    it('empty-tag-ignored', () => {
      const t = new SessionTags();
      t.add('');
      expect(t.list().length).toBe(0);
    });
  });

  describe('remove', () => {
    it('removes-existing', () => {
      const t = new SessionTags();
      t.add('coding');
      expect(t.remove('coding')).toBe(true);
      expect(t.has('coding')).toBe(false);
    });
    it('returns-false-absent', () => {
      const t = new SessionTags();
      expect(t.remove('absent')).toBe(false);
    });
  });

  describe('toggle', () => {
    it('adds-when-absent', () => {
      const t = new SessionTags();
      expect(t.toggle('tag')).toBe(true);
      expect(t.has('tag')).toBe(true);
    });
    it('removes-when-present', () => {
      const t = new SessionTags();
      t.add('tag');
      expect(t.toggle('tag')).toBe(false);
      expect(t.has('tag')).toBe(false);
    });
    it('empty-returns-false', () => {
      const t = new SessionTags();
      expect(t.toggle('')).toBe(false);
    });
  });

  describe('list', () => {
    it('empty-initially', () => {
      expect(new SessionTags().list()).toEqual([]);
    });
    it('sorted', () => {
      const t = new SessionTags();
      t.add('z');
      t.add('a');
      t.add('m');
      expect(t.list()).toEqual(['a', 'm', 'z']);
    });
  });

  describe('clear', () => {
    it('empties-all-tags', () => {
      const t = new SessionTags();
      t.add('a');
      t.add('b');
      t.clear();
      expect(t.list()).toEqual([]);
    });
  });

  describe('matchesAny/matchesAll', () => {
    it('matchesAny-true', () => {
      const t = new SessionTags();
      t.add('coding');
      expect(t.matchesAny(['coding', 'shell'])).toBe(true);
    });
    it('matchesAny-false', () => {
      const t = new SessionTags();
      t.add('coding');
      expect(t.matchesAny(['shell', 'web'])).toBe(false);
    });
    it('matchesAny-empty-false', () => {
      const t = new SessionTags();
      expect(t.matchesAny([])).toBe(false);
    });
    it('matchesAll-true', () => {
      const t = new SessionTags();
      t.add('a');
      t.add('b');
      expect(t.matchesAll(['a', 'b'])).toBe(true);
    });
    it('matchesAll-false-missing-one', () => {
      const t = new SessionTags();
      t.add('a');
      expect(t.matchesAll(['a', 'b'])).toBe(false);
    });
  });

  describe('toJSON/fromJSON', () => {
    it('roundtrip', () => {
      const t = new SessionTags();
      t.add('a');
      t.add('b');
      const json = t.toJSON();
      const t2 = SessionTags.fromJSON(json);
      expect(t2.has('a')).toBe(true);
      expect(t2.has('b')).toBe(true);
    });
    it('fromJSON-invalid-returns-empty', () => {
      const t = SessionTags.fromJSON(null);
      expect(t.list()).toEqual([]);
    });
  });
});

describe('autoSuggestTags', () => {
  it('coding-from-edit', () => {
    const tags = autoSuggestTags({ toolCounts: new Map([['Edit', 2]]) });
    expect(tags).toContain('coding');
  });
  it('shell-from-bash', () => {
    const tags = autoSuggestTags({ toolCounts: new Map([['Bash', 1]]) });
    expect(tags).toContain('shell');
  });
  it('bugfix-from-requests', () => {
    const tags = autoSuggestTags({ userRequests: ['修复bug'] });
    expect(tags).toContain('bugfix');
  });
  it('testing-from-requests', () => {
    const tags = autoSuggestTags({ userRequests: ['写test'] });
    expect(tags).toContain('testing');
  });
  it('empty-context', () => {
    const tags = autoSuggestTags({});
    expect(Array.isArray(tags)).toBe(true);
  });
});
