/**
 * TDD 测试：SessionResumeManager
 *
 * 对应 Claude Code 的会话恢复机制（claude --resume / --continue）
 * 管理会话快照的保存和加载
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SessionResumeManager, type SessionSnapshot } from './session_resume_manager2.js';

describe('SessionResumeManager', () => {
  // ── save / load ──────────────────────────────────────────────────────────────

  it('save stores a snapshot keyed by sessionId', () => {
    const mgr = new SessionResumeManager();
    const snapshot: SessionSnapshot = {
      sessionId: 'sess-001',
      messages: [{ role: 'user', content: 'hello' }],
      model: 'claude-sonnet-4-5',
      savedAt: Date.now(),
    };
    mgr.save(snapshot);
    assert.ok(mgr.has('sess-001'));
  });

  it('load returns the stored snapshot', () => {
    const mgr = new SessionResumeManager();
    const snapshot: SessionSnapshot = {
      sessionId: 'sess-002',
      messages: [{ role: 'user', content: 'hi' }],
      model: 'claude-opus-4-5',
      savedAt: Date.now(),
    };
    mgr.save(snapshot);
    const loaded = mgr.load('sess-002');
    assert.equal(loaded?.sessionId, 'sess-002');
    assert.equal(loaded?.model, 'claude-opus-4-5');
  });

  it('load returns undefined for unknown sessionId', () => {
    const mgr = new SessionResumeManager();
    assert.equal(mgr.load('no-such-session'), undefined);
  });

  // ── latest ───────────────────────────────────────────────────────────────────

  it('latest returns the most recently saved session', () => {
    const mgr = new SessionResumeManager();
    mgr.save({ sessionId: 'old', messages: [], model: 'haiku', savedAt: 1000 });
    mgr.save({ sessionId: 'new', messages: [], model: 'sonnet', savedAt: 2000 });
    const latest = mgr.latest();
    assert.equal(latest?.sessionId, 'new');
  });

  it('latest returns undefined when no sessions saved', () => {
    const mgr = new SessionResumeManager();
    assert.equal(mgr.latest(), undefined);
  });

  // ── delete ───────────────────────────────────────────────────────────────────

  it('delete removes a session', () => {
    const mgr = new SessionResumeManager();
    mgr.save({ sessionId: 'to-delete', messages: [], model: 'sonnet', savedAt: 0 });
    mgr.delete('to-delete');
    assert.equal(mgr.has('to-delete'), false);
  });

  it('delete unknown session is a no-op', () => {
    const mgr = new SessionResumeManager();
    assert.doesNotThrow(() => mgr.delete('ghost'));
  });

  // ── list ─────────────────────────────────────────────────────────────────────

  it('list returns all session ids ordered by savedAt desc', () => {
    const mgr = new SessionResumeManager();
    mgr.save({ sessionId: 'a', messages: [], model: 'm', savedAt: 100 });
    mgr.save({ sessionId: 'b', messages: [], model: 'm', savedAt: 300 });
    mgr.save({ sessionId: 'c', messages: [], model: 'm', savedAt: 200 });
    const ids = mgr.list().map((s) => s.sessionId);
    assert.deepEqual(ids, ['b', 'c', 'a']);
  });

  // ── maxSessions cap ──────────────────────────────────────────────────────────

  it('evicts oldest session when maxSessions is exceeded', () => {
    const mgr = new SessionResumeManager({ maxSessions: 2 });
    mgr.save({ sessionId: 'first', messages: [], model: 'm', savedAt: 100 });
    mgr.save({ sessionId: 'second', messages: [], model: 'm', savedAt: 200 });
    mgr.save({ sessionId: 'third', messages: [], model: 'm', savedAt: 300 });
    assert.equal(mgr.has('first'), false);
    assert.equal(mgr.has('second'), true);
    assert.equal(mgr.has('third'), true);
  });
});
