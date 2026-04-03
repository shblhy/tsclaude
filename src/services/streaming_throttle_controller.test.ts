/**
 * TDD 测试：StreamingThrottleController
 *
 * 对应 Claude Code 流式渲染的速率控制：
 * 防止 LLM 流式响应速度过快导致终端渲染卡顿
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { StreamingThrottleController } from './streaming_throttle_controller.js';

describe('StreamingThrottleController', () => {
  // ── shouldFlush ──────────────────────────────────────────────────────────────

  it('shouldFlush is true for first chunk', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 50 });
    assert.equal(ctrl.shouldFlush(), true);
  });

  it('shouldFlush is false immediately after flush', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 100 });
    ctrl.recordFlush();
    assert.equal(ctrl.shouldFlush(), false);
  });

  it('shouldFlush is true after interval has elapsed', async () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 10 });
    ctrl.recordFlush();
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(ctrl.shouldFlush(), true);
  });

  // ── buffer ───────────────────────────────────────────────────────────────────

  it('addChunk accumulates content', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 50 });
    ctrl.addChunk('hello ');
    ctrl.addChunk('world');
    assert.equal(ctrl.bufferedContent(), 'hello world');
  });

  it('flush returns buffered content and clears buffer', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 50 });
    ctrl.addChunk('abc');
    const content = ctrl.flush();
    assert.equal(content, 'abc');
    assert.equal(ctrl.bufferedContent(), '');
  });

  it('flush with no buffer returns empty string', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 50 });
    assert.equal(ctrl.flush(), '');
  });

  // ── forceFlush ───────────────────────────────────────────────────────────────

  it('forceFlush overrides throttle and returns content', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 10000 });
    ctrl.recordFlush(); // mark as just flushed
    ctrl.addChunk('urgent');
    const content = ctrl.forceFlush();
    assert.equal(content, 'urgent');
  });

  // ── stats ────────────────────────────────────────────────────────────────────

  it('flushCount increments on each flush', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 0 });
    ctrl.addChunk('a');
    ctrl.flush();
    ctrl.addChunk('b');
    ctrl.flush();
    assert.equal(ctrl.stats().flushCount, 2);
  });

  it('totalCharsDelivered accumulates across flushes', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 0 });
    ctrl.addChunk('hello');
    ctrl.flush();
    ctrl.addChunk('world');
    ctrl.flush();
    assert.equal(ctrl.stats().totalCharsDelivered, 10);
  });

  // ── reset ────────────────────────────────────────────────────────────────────

  it('reset clears buffer and stats', () => {
    const ctrl = new StreamingThrottleController({ minIntervalMs: 0 });
    ctrl.addChunk('data');
    ctrl.flush();
    ctrl.reset();
    assert.equal(ctrl.bufferedContent(), '');
    assert.equal(ctrl.stats().flushCount, 0);
  });
});
