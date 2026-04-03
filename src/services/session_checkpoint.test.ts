import { describe, it, expect, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { SessionCheckpointManager } from './session_checkpoint.js';

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tsclaude-ckpt-'));
}

function cleanup(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

describe('SessionCheckpointManager', () => {
  const dirs: string[] = [];

  afterEach(() => {
    for (const dir of dirs) cleanup(dir);
    dirs.length = 0;
  });

  function makeManager(): { manager: SessionCheckpointManager; dir: string } {
    const dir = makeTempDir();
    dirs.push(dir);
    return { manager: new SessionCheckpointManager(dir), dir };
  }

  describe('constructor', () => {
    it('creates base directory if it does not exist', () => {
      const tmpBase = path.join(os.tmpdir(), `tsclaude-new-${Date.now()}`);
      dirs.push(tmpBase);
      new SessionCheckpointManager(tmpBase);
      expect(fs.existsSync(tmpBase)).toBe(true);
    });
  });

  describe('save', () => {
    it('saves a checkpoint and returns data with id', () => {
      const { manager } = makeManager();
      const cp = manager.save('session-1', [{ role: 'user', content: 'hello' }]);
      expect(typeof cp.id).toBe('string');
      expect(cp.id.length).toBeGreaterThan(0);
    });

    it('saves with label', () => {
      const { manager } = makeManager();
      const cp = manager.save('session-1', [], { label: 'feature done' });
      expect(cp.label).toBe('feature done');
    });

    it('stores correct sessionId', () => {
      const { manager } = makeManager();
      const cp = manager.save('my-session', []);
      expect(cp.sessionId).toBe('my-session');
    });

    it('stores message count', () => {
      const { manager } = makeManager();
      const messages = [
        { role: 'user' as const, content: 'a' },
        { role: 'assistant' as const, content: 'b' },
      ];
      const cp = manager.save('s', messages);
      expect(cp.messageCount).toBe(2);
    });

    it('stores timestamp', () => {
      const { manager } = makeManager();
      const before = Date.now();
      const cp = manager.save('s', []);
      const after = Date.now();
      expect(cp.timestamp).toBeGreaterThanOrEqual(before);
      expect(cp.timestamp).toBeLessThanOrEqual(after);
    });

    it('writes json file to disk', () => {
      const { manager, dir } = makeManager();
      const cp = manager.save('s1', []);
      const files = fs.readdirSync(dir, { recursive: true }) as string[];
      expect(files.some(f => f.includes(cp.id))).toBe(true);
    });

    it('sanitizes sessionId with special chars', () => {
      const { manager } = makeManager();
      // Should not throw
      const cp = manager.save('session/with/slashes', []);
      expect(cp.sessionId).toBe('session/with/slashes');
    });
  });

  describe('load', () => {
    it('loads a previously saved checkpoint', () => {
      const { manager } = makeManager();
      const messages = [{ role: 'user' as const, content: 'test message' }];
      const cp = manager.save('s', messages);
      const loaded = manager.load(cp.id);
      expect(loaded).not.toBeNull();
      expect(loaded!.messages[0].content).toBe('test message');
    });

    it('returns null for unknown id', () => {
      const { manager } = makeManager();
      expect(manager.load('nonexistent-id')).toBeNull();
    });
  });

  describe('list', () => {
    it('returns empty array when session has no checkpoints', () => {
      const { manager } = makeManager();
      expect(manager.list('session-x')).toEqual([]);
    });

    it('lists all checkpoints for a session', () => {
      const { manager } = makeManager();
      manager.save('sess', []);
      manager.save('sess', [{ role: 'user' as const, content: 'a' }]);
      const metas = manager.list('sess');
      expect(metas.length).toBe(2);
    });

    it('sorts by timestamp descending', () => {
      const { manager } = makeManager();
      manager.save('sess', []);
      manager.save('sess', [{ role: 'user' as const, content: 'last' }]);
      const metas = manager.list('sess');
      // sorted desc: first element should be more recently updated or same time
      expect(metas.length).toBe(2);
      // timestamps should be in non-ascending order
      expect(metas[0].timestamp).toBeGreaterThanOrEqual(metas[1].timestamp);
    });

    it('does not include messages in list result', () => {
      const { manager } = makeManager();
      manager.save('sess', [{ role: 'user' as const, content: 'msg' }]);
      const metas = manager.list('sess');
      expect((metas[0] as any).messages).toBeUndefined();
    });
  });

  describe('getLatest', () => {
    it('returns null for session with no checkpoints', () => {
      const { manager } = makeManager();
      expect(manager.getLatest('unknown')).toBeNull();
    });

    it('returns most recent checkpoint', () => {
      const { manager } = makeManager();
      manager.save('sess', [{ role: 'user' as const, content: 'first' }]);
      manager.save('sess', [{ role: 'user' as const, content: 'second' }]);
      const latest = manager.getLatest('sess');
      expect(latest).not.toBeNull();
      expect(latest!.messages[0].content).toBe('second');
    });
  });

  describe('delete', () => {
    it('deletes a checkpoint', () => {
      const { manager } = makeManager();
      const cp = manager.save('sess', []);
      manager.delete(cp.id);
      expect(manager.load(cp.id)).toBeNull();
    });

    it('delete of non-existent id is no-op', () => {
      const { manager } = makeManager();
      expect(() => manager.delete('ghost-id')).not.toThrow();
    });

    it('deleted checkpoint not in list', () => {
      const { manager } = makeManager();
      const cp = manager.save('sess', []);
      manager.delete(cp.id);
      expect(manager.list('sess').map(m => m.id)).not.toContain(cp.id);
    });
  });
});
