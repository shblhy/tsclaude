/**
 * TDD 测试：HookEventDispatcher
 *
 * 对应 Claude Code 的 Hook 系统（5 个生命周期切入点）：
 * PreToolUse / PostToolUse / Notification / Stop / SessionEnd
 * 执行注册的 shell 命令并将 hook 输出传回主流程
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HookEventDispatcher,
  HookEvent,
  type HookDefinition,
  type HookResult,
} from './hook_event_dispatcher.js';

describe('HookEventDispatcher', () => {
  // ── register ─────────────────────────────────────────────────────────────────

  it('register adds a hook for a lifecycle event', () => {
    const dispatcher = new HookEventDispatcher();
    dispatcher.register(HookEvent.PreToolUse, { command: 'echo pre' });
    assert.equal(dispatcher.hookCount(HookEvent.PreToolUse), 1);
  });

  it('multiple hooks can be registered for the same event', () => {
    const dispatcher = new HookEventDispatcher();
    dispatcher.register(HookEvent.PostToolUse, { command: 'echo a' });
    dispatcher.register(HookEvent.PostToolUse, { command: 'echo b' });
    assert.equal(dispatcher.hookCount(HookEvent.PostToolUse), 2);
  });

  it('hookCount returns 0 for event with no hooks', () => {
    const dispatcher = new HookEventDispatcher();
    assert.equal(dispatcher.hookCount(HookEvent.Stop), 0);
  });

  // ── dispatch (sync simulation) ───────────────────────────────────────────────

  it('dispatch calls all registered hooks and returns results', async () => {
    const dispatcher = new HookEventDispatcher({ dryRun: true });
    dispatcher.register(HookEvent.PreToolUse, { command: 'echo hook1' });
    dispatcher.register(HookEvent.PreToolUse, { command: 'echo hook2' });
    const results = await dispatcher.dispatch(HookEvent.PreToolUse, { tool: 'Bash' });
    assert.equal(results.length, 2);
  });

  it('dispatch returns empty array when no hooks registered', async () => {
    const dispatcher = new HookEventDispatcher({ dryRun: true });
    const results = await dispatcher.dispatch(HookEvent.Stop, {});
    assert.deepEqual(results, []);
  });

  it('dryRun mode returns simulated results without executing', async () => {
    const dispatcher = new HookEventDispatcher({ dryRun: true });
    dispatcher.register(HookEvent.Notification, { command: 'some-notifier arg' });
    const results = await dispatcher.dispatch(HookEvent.Notification, { message: 'hi' });
    assert.equal(results[0].dryRun, true);
  });

  // ── unregister ───────────────────────────────────────────────────────────────

  it('unregisterAll removes all hooks for an event', () => {
    const dispatcher = new HookEventDispatcher();
    dispatcher.register(HookEvent.SessionEnd, { command: 'echo done' });
    dispatcher.unregisterAll(HookEvent.SessionEnd);
    assert.equal(dispatcher.hookCount(HookEvent.SessionEnd), 0);
  });

  // ── context injection ─────────────────────────────────────────────────────────

  it('dispatch context is passed through to hook result', async () => {
    const dispatcher = new HookEventDispatcher({ dryRun: true });
    dispatcher.register(HookEvent.PostToolUse, { command: 'echo post' });
    const ctx = { tool: 'Read', exitCode: 0 };
    const results = await dispatcher.dispatch(HookEvent.PostToolUse, ctx);
    assert.deepEqual(results[0].context, ctx);
  });

  // ── listHooks ─────────────────────────────────────────────────────────────────

  it('listHooks returns all hooks across all events', () => {
    const dispatcher = new HookEventDispatcher();
    dispatcher.register(HookEvent.PreToolUse, { command: 'a' });
    dispatcher.register(HookEvent.Stop, { command: 'b' });
    const all = dispatcher.listHooks();
    assert.equal(all.length, 2);
  });
});
