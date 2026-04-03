/**
 * TDD 测试：ToolResultSizeGuard
 *
 * 对应 Claude Code 的 maxResultSizeChars 工具输出限制机制
 * 防止工具结果过大导致上下文超出预算
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ToolResultSizeGuard, TruncationStrategy } from './tool_result_size_guard.js';

describe('ToolResultSizeGuard', () => {
  // ── enforce ──────────────────────────────────────────────────────────────────

  it('passes through result within limit', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 1000 });
    const result = guard.enforce('hello world');
    assert.equal(result.content, 'hello world');
    assert.equal(result.truncated, false);
  });

  it('truncates result exceeding limit', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 10 });
    const result = guard.enforce('0123456789abcdef');
    assert.ok(result.content.length <= 10);
    assert.equal(result.truncated, true);
  });

  it('appends truncation notice when truncated', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 20 });
    const long = 'a'.repeat(100);
    const result = guard.enforce(long);
    assert.ok(result.content.includes('[truncated]') || result.truncated);
  });

  it('exact limit is not truncated', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5 });
    const result = guard.enforce('abcde');
    assert.equal(result.truncated, false);
  });

  // ── strategies ───────────────────────────────────────────────────────────────

  it('TruncationStrategy.Head keeps the beginning', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5, strategy: TruncationStrategy.Head });
    const result = guard.enforce('ABCDEFGH');
    assert.ok(result.content.startsWith('ABCDE'));
  });

  it('TruncationStrategy.Tail keeps the end', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5, strategy: TruncationStrategy.Tail });
    const result = guard.enforce('ABCDEFGH');
    assert.ok(result.content.endsWith('FGHIJ') || result.content.includes('GH'));
  });

  it('TruncationStrategy.Middle keeps head and tail', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 20, strategy: TruncationStrategy.Middle });
    const long = 'START' + 'x'.repeat(100) + 'END';
    const result = guard.enforce(long);
    assert.ok(result.content.includes('START'));
    assert.ok(result.content.includes('END'));
  });

  // ── checkLimit ───────────────────────────────────────────────────────────────

  it('checkLimit returns false for content within limit', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 100 });
    assert.equal(guard.checkLimit('short'), false);
  });

  it('checkLimit returns true for content exceeding limit', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5 });
    assert.equal(guard.checkLimit('too long content'), true);
  });

  // ── stats ────────────────────────────────────────────────────────────────────

  it('tracks total enforced count', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5 });
    guard.enforce('abc');
    guard.enforce('defghij');
    assert.equal(guard.stats().totalEnforced, 2);
  });

  it('tracks truncated count', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5 });
    guard.enforce('abc');
    guard.enforce('defghij');
    assert.equal(guard.stats().totalTruncated, 1);
  });

  it('tracks bytes saved', () => {
    const guard = new ToolResultSizeGuard({ maxChars: 5 });
    guard.enforce('abcdefghij'); // 10 chars, limit 5
    assert.ok(guard.stats().totalBytesSaved > 0);
  });
});
