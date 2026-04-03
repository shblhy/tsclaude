/**
 * TDD 测试：HookLifecycleManager
 * 管理 Claude Code 的 5 个生命周期 Hook 切入点
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HookLifecycleManager,
  type HookDefinition,
  type HookEvent,
  HookPoint,
} from './hook_lifecycle_manager.js';

describe('HookLifecycleManager', () => {
  // ── register ────────────────────────────────────────────────────────────────

  it('register: accepts valid hook definitions', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.PreToolUse, command: 'echo pre' });
    assert.equal(mgr.getHooks(HookPoint.PreToolUse).length, 1);
  });

  it('register: multiple hooks on same point', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.PostToolUse, command: 'echo post1' });
    mgr.register({ point: HookPoint.PostToolUse, command: 'echo post2' });
    assert.equal(mgr.getHooks(HookPoint.PostToolUse).length, 2);
  });

  it('register: different points are independent', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.Stop, command: 'echo stop' });
    assert.equal(mgr.getHooks(HookPoint.PreToolUse).length, 0);
    assert.equal(mgr.getHooks(HookPoint.Stop).length, 1);
  });

  // ── getHooks ────────────────────────────────────────────────────────────────

  it('getHooks: returns empty array for point with no hooks', () => {
    const mgr = new HookLifecycleManager();
    assert.deepEqual(mgr.getHooks(HookPoint.Notification), []);
  });

  it('getHooks: preserves registration order', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.PreToolUse, command: 'echo first' });
    mgr.register({ point: HookPoint.PreToolUse, command: 'echo second' });
    const hooks = mgr.getHooks(HookPoint.PreToolUse);
    assert.equal(hooks[0].command, 'echo first');
    assert.equal(hooks[1].command, 'echo second');
  });

  // ── buildEnv ────────────────────────────────────────────────────────────────

  it('buildEnv: PreToolUse includes TOOL_NAME', () => {
    const mgr = new HookLifecycleManager();
    const env = mgr.buildEnv(HookPoint.PreToolUse, { toolName: 'Bash', toolInput: '{}' });
    assert.equal(env['CLAUDE_TOOL_NAME'], 'Bash');
  });

  it('buildEnv: PostToolUse includes TOOL_EXIT_CODE', () => {
    const mgr = new HookLifecycleManager();
    const env = mgr.buildEnv(HookPoint.PostToolUse, { toolName: 'Read', exitCode: 0 });
    assert.equal(env['CLAUDE_TOOL_EXIT_CODE'], '0');
  });

  it('buildEnv: always includes CLAUDE_HOOK_POINT', () => {
    const mgr = new HookLifecycleManager();
    const env = mgr.buildEnv(HookPoint.SessionEnd, {});
    assert.equal(env['CLAUDE_HOOK_POINT'], 'SessionEnd');
  });

  // ── unregisterAll ───────────────────────────────────────────────────────────

  it('unregisterAll: clears all hooks for a point', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.Stop, command: 'echo a' });
    mgr.register({ point: HookPoint.Stop, command: 'echo b' });
    mgr.unregisterAll(HookPoint.Stop);
    assert.equal(mgr.getHooks(HookPoint.Stop).length, 0);
  });

  it('unregisterAll: does not affect other points', () => {
    const mgr = new HookLifecycleManager();
    mgr.register({ point: HookPoint.Stop, command: 'echo stop' });
    mgr.register({ point: HookPoint.Notification, command: 'echo notify' });
    mgr.unregisterAll(HookPoint.Stop);
    assert.equal(mgr.getHooks(HookPoint.Notification).length, 1);
  });

  // ── all 5 hook points exist ──────────────────────────────────────────────────

  it('all 5 hook points are defined', () => {
    assert.ok(HookPoint.PreToolUse);
    assert.ok(HookPoint.PostToolUse);
    assert.ok(HookPoint.Notification);
    assert.ok(HookPoint.Stop);
    assert.ok(HookPoint.SessionEnd);
  });
});
