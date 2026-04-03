import { describe, it, expect, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { SessionStore } from './session_store.js';

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-sess-'));
}

function cleanup(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe('SessionStore', () => {
  const dirs: string[] = [];

  afterEach(() => {
    for (const dir of dirs) cleanup(dir);
    dirs.length = 0;
  });

  function makeStore(sessionId?: string): { store: SessionStore; dir: string } {
    const dir = makeTempDir();
    dirs.push(dir);
    return { store: new SessionStore('/test/cwd', sessionId, dir), dir };
  }

  describe('constructor and id', () => {
    it('generates session id if not provided', () => {
      const { store } = makeStore();
      expect(typeof store.id).toBe('string');
      expect(store.id.length).toBeGreaterThan(0);
    });

    it('uses provided session id', () => {
      const { store } = makeStore('my-session-id');
      expect(store.id).toBe('my-session-id');
    });

    it('creates sessions directory if not exists', () => {
      const newDir = path.join(os.tmpdir(), `tsclaude-new-${Date.now()}`);
      dirs.push(newDir);
      new SessionStore('/cwd', undefined, newDir);
      expect(fs.existsSync(newDir)).toBe(true);
    });
  });

  describe('save and load', () => {
    it('saves messages and load returns them', () => {
      const { store } = makeStore('sess1');
      const messages = [
        { role: 'user' as const, content: 'hello' },
        { role: 'assistant' as const, content: 'hi there' },
      ];
      store.save(messages);
      const loaded = store.load();
      expect(loaded).not.toBeNull();
      expect(loaded!.length).toBe(2);
      expect(loaded![0].content).toBe('hello');
    });

    it('returns null when no session file exists', () => {
      const { store } = makeStore('nonexistent-session');
      expect(store.load()).toBeNull();
    });

    it('does not save empty messages array', () => {
      const { store, dir } = makeStore('empty-sess');
      store.save([]);
      const files = fs.readdirSync(dir);
      expect(files.length).toBe(0);
    });

    it('overwrites previous save with new messages', () => {
      const { store } = makeStore('update-sess');
      store.save([{ role: 'user' as const, content: 'first' }]);
      store.save([
        { role: 'user' as const, content: 'first' },
        { role: 'assistant' as const, content: 'second' },
      ]);
      const loaded = store.load();
      expect(loaded!.length).toBe(2);
    });
  });

  describe('info', () => {
    it('returns null when no session saved yet', () => {
      const { store } = makeStore('info-test');
      expect(store.info()).toBeNull();
    });

    it('returns session meta after save', () => {
      const { store } = makeStore('info-test-2');
      store.save([{ role: 'user' as const, content: 'test message' }]);
      const info = store.info();
      expect(info).not.toBeNull();
      expect(info!.id).toBe('info-test-2');
    });

    it('meta includes messageCount', () => {
      const { store } = makeStore('meta-test');
      store.save([
        { role: 'user' as const, content: 'a' },
        { role: 'assistant' as const, content: 'b' },
      ]);
      expect(store.info()!.messageCount).toBe(2);
    });

    it('meta includes firstUserMessage (truncated to 80 chars)', () => {
      const { store } = makeStore('first-msg-test');
      const longMsg = 'x'.repeat(100);
      store.save([{ role: 'user' as const, content: longMsg }]);
      const meta = store.info()!;
      expect(meta.firstUserMessage.length).toBeLessThanOrEqual(80);
    });

    it('meta includes cwd', () => {
      const { store } = makeStore('cwd-test');
      store.save([{ role: 'user' as const, content: 'msg' }]);
      expect(store.info()!.cwd).toBe('/test/cwd');
    });
  });

  describe('loadById', () => {
    it('loads messages by session id from another store instance', () => {
      const { store, dir } = makeStore('shared-id');
      store.save([{ role: 'user' as const, content: 'shared message' }]);
      // Create second store pointing to same dir
      dirs.push(dir);
      const store2 = new SessionStore('/cwd', 'other-id', dir);
      const msgs = store2.loadById('shared-id');
      expect(msgs).not.toBeNull();
      expect(msgs![0].content).toBe('shared message');
    });

    it('returns null for unknown id', () => {
      const { store } = makeStore();
      expect(store.loadById('totally-unknown-id')).toBeNull();
    });
  });

  describe('listAll', () => {
    it('returns empty array when no sessions', () => {
      const { store } = makeStore();
      expect(store.listAll()).toEqual([]);
    });

    it('lists all saved sessions', () => {
      const dir = makeTempDir();
      dirs.push(dir);
      const s1 = new SessionStore('/cwd', 'sess-a', dir);
      const s2 = new SessionStore('/cwd', 'sess-b', dir);
      s1.save([{ role: 'user' as const, content: 'a' }]);
      s2.save([{ role: 'user' as const, content: 'b' }]);
      const all = s1.listAll();
      expect(all.length).toBe(2);
      const ids = all.map(s => s.id);
      expect(ids).toContain('sess-a');
      expect(ids).toContain('sess-b');
    });
  });

  describe('switchTo', () => {
    it('switches to existing session and returns true', () => {
      const dir = makeTempDir();
      dirs.push(dir);
      const s1 = new SessionStore('/cwd', 'target', dir);
      s1.save([{ role: 'user' as const, content: 'from s1' }]);
      const s2 = new SessionStore('/cwd', 'current', dir);
      const result = s2.switchTo('target');
      expect(result).toBe(true);
      expect(s2.id).toBe('target');
    });

    it('returns false for non-existent session', () => {
      const { store } = makeStore();
      expect(store.switchTo('does-not-exist')).toBe(false);
    });
  });

  describe('tag management', () => {
    it('addTag returns true on first add', () => {
      const { store } = makeStore();
      expect(store.addTag('important')).toBe(true);
    });

    it('addTag returns false if tag already exists', () => {
      const { store } = makeStore();
      store.addTag('important');
      expect(store.addTag('important')).toBe(false);
    });

    it('removeTag returns true for existing tag', () => {
      const { store } = makeStore();
      store.addTag('to-remove');
      expect(store.removeTag('to-remove')).toBe(true);
    });

    it('removeTag returns false for non-existent tag', () => {
      const { store } = makeStore();
      expect(store.removeTag('ghost')).toBe(false);
    });

    it('getTags returns all added tags', () => {
      const { store } = makeStore();
      store.addTag('a');
      store.addTag('b');
      const tags = store.getTags();
      expect(tags).toContain('a');
      expect(tags).toContain('b');
    });

    it('hasTag returns true for existing tag', () => {
      const { store } = makeStore();
      store.addTag('mytag');
      expect(store.hasTag('mytag')).toBe(true);
    });

    it('hasTag returns false for missing tag', () => {
      const { store } = makeStore();
      expect(store.hasTag('missing')).toBe(false);
    });

    it('tags are persisted in meta when saving', () => {
      const { store } = makeStore('tag-persist');
      store.addTag('work');
      store.save([{ role: 'user' as const, content: 'msg' }]);
      const meta = store.info()!;
      expect(meta.tags).toContain('work');
    });

    it('loadTags restores tags from saved meta', () => {
      const { store } = makeStore('tag-load');
      store.addTag('restored-tag');
      store.save([{ role: 'user' as const, content: 'msg' }]);
      // New store instance loading same session
      const { dir } = makeStore(); // just to get a ref
      const { store: newStore } = makeStore('tag-load');
      // Actually need same dir
      const dir2 = makeTempDir();
      dirs.push(dir2);
      const original = new SessionStore('/cwd', 'tag-load2', dir2);
      original.addTag('my-tag');
      original.save([{ role: 'user' as const, content: 'msg' }]);
      const restored = new SessionStore('/cwd', 'tag-load2', dir2);
      restored.loadTags();
      expect(restored.hasTag('my-tag')).toBe(true);
    });
  });
});
