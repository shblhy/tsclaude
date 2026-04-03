/**
 * TDD: ToolCallRetryCoordinator
 *
 * 对应 Claude Code 的工具调用失败重试协调逻辑
 * 跟踪工具调用失败次数，决定是否重试以及重试策略
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolCallRetryCoordinator } from './tool_call_retry_coordinator.js';

describe('ToolCallRetryCoordinator', () => {
  it('starts with zero retries for any tool', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    assert.equal(c.getRetryCount('bash_1'), 0);
  });

  it('recordFailure increments retry count', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('bash_1', 'timeout');
    assert.equal(c.getRetryCount('bash_1'), 1);
  });

  it('shouldRetry returns true when under max', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('tool_1', 'error');
    assert.equal(c.shouldRetry('tool_1'), true);
  });

  it('shouldRetry returns false when at max retries', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 2 });
    c.recordFailure('tool_1', 'err1');
    c.recordFailure('tool_1', 'err2');
    assert.equal(c.shouldRetry('tool_1'), false);
  });

  it('shouldRetry returns true for fresh tool', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    assert.equal(c.shouldRetry('new_tool'), true);
  });

  it('lastError returns most recent error message', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('t1', 'first error');
    c.recordFailure('t1', 'second error');
    assert.equal(c.lastError('t1'), 'second error');
  });

  it('lastError returns null for unknown tool', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    assert.equal(c.lastError('unknown'), null);
  });

  it('recordSuccess resets retry count', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('t1', 'err');
    c.recordFailure('t1', 'err2');
    c.recordSuccess('t1');
    assert.equal(c.getRetryCount('t1'), 0);
    assert.equal(c.shouldRetry('t1'), true);
  });

  it('totalFailures sums failures across all tools', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('t1', 'e1');
    c.recordFailure('t1', 'e2');
    c.recordFailure('t2', 'e3');
    assert.equal(c.totalFailures, 3);
  });

  it('exhaustedTools returns tools that hit maxRetries', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 2 });
    c.recordFailure('t1', 'e1');
    c.recordFailure('t1', 'e2');
    c.recordFailure('t2', 'e3');
    const exhausted = c.exhaustedTools;
    assert.ok(exhausted.includes('t1'));
    assert.ok(!exhausted.includes('t2'));
  });

  it('retryDelayMs returns exponential backoff', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 5, baseDelayMs: 100 });
    c.recordFailure('t1', 'e');
    assert.equal(c.retryDelayMs('t1'), 100);
    c.recordFailure('t1', 'e');
    assert.equal(c.retryDelayMs('t1'), 200);
    c.recordFailure('t1', 'e');
    assert.equal(c.retryDelayMs('t1'), 400);
  });

  it('reset clears all state', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    c.recordFailure('t1', 'e');
    c.recordFailure('t2', 'e');
    c.reset();
    assert.equal(c.totalFailures, 0);
    assert.equal(c.exhaustedTools.length, 0);
  });

  it('isRetryableError returns true for transient errors', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    assert.equal(c.isRetryableError('Connection timeout'), true);
    assert.equal(c.isRetryableError('Rate limit exceeded'), true);
  });

  it('isRetryableError returns false for permanent errors', () => {
    const c = new ToolCallRetryCoordinator({ maxRetries: 3 });
    assert.equal(c.isRetryableError('Permission denied'), false);
    assert.equal(c.isRetryableError('File not found'), false);
  });
});
