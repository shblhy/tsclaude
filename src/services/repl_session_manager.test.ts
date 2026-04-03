/**
 * TDD: ReplSessionManager - REPL 会话生命周期管理器
 *
 * 对应 Claude Code REPL 核心循环的会话管理部分：
 * - 创建/销毁会话
 * - 维护会话元数据（创建时间、消息计数、费用）
 * - 会话状态机（initializing → active → suspended → terminated）
 * - 切换当前活跃会话
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ReplSessionManager,
  type ReplSessionState,
} from './repl_session_manager.js';

describe('ReplSessionManager', () => {
  it('should create a session with unique id', () => {
    const mgr = new ReplSessionManager();
    const s1 = mgr.create();
    const s2 = mgr.create();
    assert.ok(s1.id);
    assert.ok(s2.id);
    assert.notEqual(s1.id, s2.id);
  });

  it('should start session in initializing state', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    assert.equal(session.state, 'initializing');
  });

  it('should activate a session', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    mgr.activate(session.id);
    assert.equal(mgr.get(session.id)?.state, 'active');
  });

  it('should suspend an active session', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    mgr.activate(session.id);
    mgr.suspend(session.id);
    assert.equal(mgr.get(session.id)?.state, 'suspended');
  });

  it('should terminate a session', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    mgr.activate(session.id);
    mgr.terminate(session.id);
    assert.equal(mgr.get(session.id)?.state, 'terminated');
  });

  it('should track the active session', () => {
    const mgr = new ReplSessionManager();
    const s1 = mgr.create();
    const s2 = mgr.create();
    mgr.activate(s1.id);
    mgr.setActive(s1.id);
    assert.equal(mgr.activeId(), s1.id);
    mgr.setActive(s2.id);
    assert.equal(mgr.activeId(), s2.id);
  });

  it('should increment message count', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    mgr.incrementMessages(session.id);
    mgr.incrementMessages(session.id);
    assert.equal(mgr.get(session.id)?.messageCount, 2);
  });

  it('should accumulate cost', () => {
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    mgr.addCost(session.id, 0.001);
    mgr.addCost(session.id, 0.002);
    const cost = mgr.get(session.id)?.totalCost;
    assert.ok(Math.abs((cost ?? 0) - 0.003) < 0.0001);
  });

  it('should list non-terminated sessions', () => {
    const mgr = new ReplSessionManager();
    const s1 = mgr.create();
    const s2 = mgr.create();
    mgr.activate(s1.id);
    mgr.terminate(s1.id);
    const active = mgr.listActive();
    assert.equal(active.length, 1);
    assert.equal(active[0]!.id, s2.id);
  });

  it('should record session creation time', () => {
    const before = Date.now();
    const mgr = new ReplSessionManager();
    const session = mgr.create();
    const after = Date.now();
    assert.ok(session.createdAt >= before && session.createdAt <= after);
  });

  it('should return null for unknown session', () => {
    const mgr = new ReplSessionManager();
    assert.equal(mgr.get('nonexistent'), null);
  });
});
