/**
 * TDD: ErrorBoundaryHandler - 错误边界处理器
 *
 * 对应 Claude Code 的顶层错误捕获与分类机制：
 * - 捕获并分类错误（network/permission/user/tool/api/unknown）
 * - 注册错误处理器（按类型）
 * - 提供重试决策
 * - 错误历史记录
 * - 致命错误触发关闭回调
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ErrorBoundaryHandler,
  type BoundaryErrorType,
} from './error_boundary_handler.js';

describe('ErrorBoundaryHandler', () => {
  it('should classify network error', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('ECONNREFUSED connection refused');
    assert.equal(handler.classify(err), 'network');
  });

  it('should classify permission error', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('EACCES permission denied');
    assert.equal(handler.classify(err), 'permission');
  });

  it('should classify API rate limit error', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('429 rate limit exceeded');
    assert.equal(handler.classify(err), 'api');
  });

  it('should classify unknown error', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('something weird');
    assert.equal(handler.classify(err), 'unknown');
  });

  it('should call type-specific handler', () => {
    const handler = new ErrorBoundaryHandler();
    let called = false;
    handler.on('network', () => { called = true; });
    const err = new Error('ECONNREFUSED');
    handler.handle(err);
    assert.equal(called, true);
  });

  it('should call fallback handler for unregistered type', () => {
    const handler = new ErrorBoundaryHandler();
    let fallbackCalled = false;
    handler.onFallback(() => { fallbackCalled = true; });
    handler.handle(new Error('unknown error'));
    assert.equal(fallbackCalled, true);
  });

  it('should record error in history', () => {
    const handler = new ErrorBoundaryHandler();
    handler.handle(new Error('test error'));
    assert.equal(handler.history().length, 1);
  });

  it('should recommend retry for network errors', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('ECONNREFUSED');
    assert.equal(handler.shouldRetry(err), true);
  });

  it('should not retry permission errors', () => {
    const handler = new ErrorBoundaryHandler();
    const err = new Error('EACCES permission denied');
    assert.equal(handler.shouldRetry(err), false);
  });

  it('should mark fatal errors and call shutdown callback', () => {
    const handler = new ErrorBoundaryHandler();
    let shutdownCalled = false;
    handler.onShutdown(() => { shutdownCalled = true; });
    handler.handleFatal(new Error('fatal system error'));
    assert.equal(shutdownCalled, true);
  });

  it('should limit error history size', () => {
    const handler = new ErrorBoundaryHandler({ maxHistory: 3 });
    for (let i = 0; i < 5; i++) {
      handler.handle(new Error(`error ${i}`));
    }
    assert.equal(handler.history().length, 3);
  });
});
