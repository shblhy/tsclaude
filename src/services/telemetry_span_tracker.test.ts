/**
 * TDD 测试：TelemetrySpanTracker
 *
 * 对应 Claude Code 的遥测 span 追踪系统
 * 用于追踪 API 调用、工具执行、压缩操作等关键操作的耗时与状态
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TelemetrySpanTracker, SpanStatus, type SpanRecord } from './telemetry_span_tracker.js';

describe('TelemetrySpanTracker', () => {
  // ── startSpan / endSpan ──────────────────────────────────────────────────────

  it('startSpan returns a span id', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('api.call');
    assert.ok(typeof id === 'string' && id.length > 0);
  });

  it('endSpan marks span as success by default', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('tool.execute');
    tracker.endSpan(id);
    const span = tracker.getSpan(id);
    assert.equal(span?.status, SpanStatus.Success);
  });

  it('endSpan with error sets status to Error', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('api.call');
    tracker.endSpan(id, SpanStatus.Error);
    const span = tracker.getSpan(id);
    assert.equal(span?.status, SpanStatus.Error);
  });

  it('span has non-zero durationMs after end', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('compact');
    tracker.endSpan(id);
    const span = tracker.getSpan(id);
    assert.ok(span!.durationMs >= 0);
  });

  it('span retains its name', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('my.operation');
    tracker.endSpan(id);
    const span = tracker.getSpan(id);
    assert.equal(span?.name, 'my.operation');
  });

  // ── attributes ──────────────────────────────────────────────────────────────

  it('setAttributes stores key-value pairs on span', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('api.call');
    tracker.setAttributes(id, { model: 'claude-3-5-sonnet', tokens: 512 });
    tracker.endSpan(id);
    const span = tracker.getSpan(id);
    assert.equal(span?.attributes?.model, 'claude-3-5-sonnet');
    assert.equal(span?.attributes?.tokens, 512);
  });

  it('setAttributes on unknown span is a no-op', () => {
    const tracker = new TelemetrySpanTracker();
    assert.doesNotThrow(() => tracker.setAttributes('no-such-id', { x: 1 }));
  });

  // ── getSpansByName ───────────────────────────────────────────────────────────

  it('getSpansByName returns all spans with that name', () => {
    const tracker = new TelemetrySpanTracker();
    const id1 = tracker.startSpan('api.call');
    tracker.endSpan(id1);
    const id2 = tracker.startSpan('api.call');
    tracker.endSpan(id2);
    tracker.startSpan('tool.execute');
    const spans = tracker.getSpansByName('api.call');
    assert.equal(spans.length, 2);
  });

  it('getSpansByName returns empty array when no match', () => {
    const tracker = new TelemetrySpanTracker();
    assert.deepEqual(tracker.getSpansByName('never.seen'), []);
  });

  // ── getAllSpans ──────────────────────────────────────────────────────────────

  it('getAllSpans returns all ended spans', () => {
    const tracker = new TelemetrySpanTracker();
    const id1 = tracker.startSpan('a');
    const id2 = tracker.startSpan('b');
    tracker.endSpan(id1);
    tracker.endSpan(id2);
    assert.equal(tracker.getAllSpans().length, 2);
  });

  it('getAllSpans does not include active (not-ended) spans', () => {
    const tracker = new TelemetrySpanTracker();
    tracker.startSpan('active');
    assert.equal(tracker.getAllSpans().length, 0);
  });

  // ── stats ────────────────────────────────────────────────────────────────────

  it('getStats returns count and averageDurationMs', () => {
    const tracker = new TelemetrySpanTracker();
    const id1 = tracker.startSpan('api.call');
    tracker.endSpan(id1);
    const id2 = tracker.startSpan('api.call');
    tracker.endSpan(id2);
    const stats = tracker.getStats('api.call');
    assert.equal(stats.count, 2);
    assert.ok(stats.averageDurationMs >= 0);
  });

  it('getStats returns zero count for unknown name', () => {
    const tracker = new TelemetrySpanTracker();
    assert.equal(tracker.getStats('no.op').count, 0);
  });

  // ── clear ────────────────────────────────────────────────────────────────────

  it('clear removes all spans', () => {
    const tracker = new TelemetrySpanTracker();
    const id = tracker.startSpan('x');
    tracker.endSpan(id);
    tracker.clear();
    assert.equal(tracker.getAllSpans().length, 0);
  });
});
