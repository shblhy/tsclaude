/**
 * TDD: InterruptHandler - Ctrl+C 中断信号处理器
 *
 * 对应 Claude Code 中处理 SIGINT 的逻辑：
 * - 单次 Ctrl+C：中断当前工具/流式输出，显示提示
 * - 双次 Ctrl+C（1秒内）：退出程序
 * - 注册/注销中断监听器
 * - 提供当前中断状态查询
 */

import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import { InterruptHandler } from './interrupt_handler.js';

describe('InterruptHandler', () => {
  let handler: InterruptHandler;

  beforeEach(() => {
    handler = new InterruptHandler({ doublePressDurationMs: 500 });
  });

  it('should not be interrupted initially', () => {
    assert.equal(handler.isInterrupted(), false);
  });

  it('should set interrupted flag on first signal', () => {
    handler.handleSignal();
    assert.equal(handler.isInterrupted(), true);
  });

  it('should reset interrupted flag', () => {
    handler.handleSignal();
    handler.reset();
    assert.equal(handler.isInterrupted(), false);
  });

  it('should track single press count', () => {
    handler.handleSignal();
    assert.equal(handler.pressCount(), 1);
  });

  it('should detect double press within window', () => {
    handler.handleSignal();
    handler.handleSignal();
    assert.equal(handler.isDoublePress(), true);
  });

  it('should not detect double press after window expires', async () => {
    const shortHandler = new InterruptHandler({ doublePressDurationMs: 10 });
    shortHandler.handleSignal();
    await new Promise(r => setTimeout(r, 50));
    shortHandler.handleSignal();
    assert.equal(shortHandler.isDoublePress(), false);
  });

  it('should reset press count after reset', () => {
    handler.handleSignal();
    handler.handleSignal();
    handler.reset();
    assert.equal(handler.pressCount(), 0);
    assert.equal(handler.isDoublePress(), false);
  });

  it('should call interrupt callback on first press', () => {
    let called = false;
    handler.onInterrupt(() => { called = true; });
    handler.handleSignal();
    assert.equal(called, true);
  });

  it('should call exit callback on double press', () => {
    let exitCalled = false;
    handler.onDoublePress(() => { exitCalled = true; });
    handler.handleSignal();
    handler.handleSignal();
    assert.equal(exitCalled, true);
  });

  it('should not call exit callback on single press', () => {
    let exitCalled = false;
    handler.onDoublePress(() => { exitCalled = true; });
    handler.handleSignal();
    assert.equal(exitCalled, false);
  });

  it('should return last press time', () => {
    const before = Date.now();
    handler.handleSignal();
    const after = Date.now();
    const lastPress = handler.lastPressTime();
    assert.ok(lastPress !== null);
    assert.ok(lastPress >= before && lastPress <= after);
  });

  it('should return null last press time initially', () => {
    assert.equal(handler.lastPressTime(), null);
  });
});
