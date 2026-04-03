/**
 * TDD: SessionRestoreManager - 会话恢复管理器测试
 *
 * 对应 Claude Code 中 --resume 和 --continue 标志的实现：
 * - 保存/加载会话状态
 * - 查找最近会话
 * - 会话元数据（标题、时间、消息数）
 * - 会话列表展示
 *
 * 运行: npx tsx --test src/services/session_restore_manager.test.ts
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { SessionRestoreManager } from './session_restore_manager.js';

describe('SessionRestoreManager', () => {
  let manager: SessionRestoreManager;

  beforeEach(() => {
    manager = new SessionRestoreManager({ maxSessions: 10 });
  });

  describe('saveSession', () => {
    it('should save a session and return session id', () => {
      const id = manager.saveSession({
        title: 'Test Session',
        messages: [{ role: 'user', content: 'hello' }],
      });
      assert.ok(typeof id === 'string');
      assert.ok(id.length > 0);
    });

    it('should store session with metadata', () => {
      const id = manager.saveSession({
        title: 'My Session',
        messages: [{ role: 'user', content: 'test' }],
      });
      const session = manager.loadSession(id);
      assert.ok(session !== null);
      assert.equal(session!.title, 'My Session');
    });

    it('should set createdAt timestamp', () => {
      const id = manager.saveSession({ title: 'ts test', messages: [] });
      const session = manager.loadSession(id);
      assert.ok(session!.createdAt instanceof Date);
    });
  });

  describe('loadSession', () => {
    it('should return null for unknown session id', () => {
      assert.equal(manager.loadSession('nonexistent'), null);
    });

    it('should load saved session by id', () => {
      const id = manager.saveSession({
        title: 'Load Test',
        messages: [{ role: 'user', content: 'msg1' }],
      });
      const session = manager.loadSession(id);
      assert.ok(session !== null);
      assert.equal(session!.messages.length, 1);
    });
  });

  describe('getMostRecent', () => {
    it('should return null when no sessions saved', () => {
      assert.equal(manager.getMostRecent(), null);
    });

    it('should return the most recently saved session', () => {
      manager.saveSession({ title: 'First', messages: [] });
      const id2 = manager.saveSession({ title: 'Second', messages: [] });
      const recent = manager.getMostRecent();
      assert.ok(recent !== null);
      assert.equal(recent!.id, id2);
    });
  });

  describe('listSessions', () => {
    it('should return empty list initially', () => {
      assert.equal(manager.listSessions().length, 0);
    });

    it('should list all saved sessions', () => {
      manager.saveSession({ title: 'A', messages: [] });
      manager.saveSession({ title: 'B', messages: [] });
      assert.equal(manager.listSessions().length, 2);
    });

    it('should return sessions sorted by most recent first', () => {
      manager.saveSession({ title: 'Older', messages: [] });
      manager.saveSession({ title: 'Newer', messages: [] });
      const list = manager.listSessions();
      assert.equal(list[0].title, 'Newer');
    });

    it('should include message count in listing', () => {
      manager.saveSession({
        title: 'Count Test',
        messages: [
          { role: 'user', content: 'a' },
          { role: 'assistant', content: 'b' },
        ],
      });
      const entry = manager.listSessions()[0];
      assert.equal(entry.messageCount, 2);
    });
  });

  describe('deleteSession', () => {
    it('should remove a session', () => {
      const id = manager.saveSession({ title: 'Delete Me', messages: [] });
      manager.deleteSession(id);
      assert.equal(manager.loadSession(id), null);
    });

    it('should do nothing for unknown id', () => {
      // Should not throw
      manager.deleteSession('nonexistent');
      assert.equal(manager.listSessions().length, 0);
    });
  });

  describe('maxSessions eviction', () => {
    it('should evict oldest session when limit reached', () => {
      const smallManager = new SessionRestoreManager({ maxSessions: 3 });
      const id1 = smallManager.saveSession({ title: 'First', messages: [] });
      smallManager.saveSession({ title: 'Second', messages: [] });
      smallManager.saveSession({ title: 'Third', messages: [] });
      smallManager.saveSession({ title: 'Fourth', messages: [] });

      assert.equal(smallManager.listSessions().length, 3);
      assert.equal(smallManager.loadSession(id1), null); // oldest evicted
    });
  });
});
