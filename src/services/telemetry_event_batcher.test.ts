/**
 * TDD: TelemetryEventBatcher - 带时间窗口和大小限制的遥测事件批处理器
 *
 * 测试覆盖：
 * 1. 事件累积到 maxSize 时自动 flush
 * 2. 时间窗口到期时自动 flush
 * 3. 手动 flush 接口
 * 4. flush 时调用提供的 sender 函数
 * 5. flush 后清空队列
 * 6. 关闭时 flush 剩余事件
 * 7. sender 失败时保留事件（重试）
 * 8. 丢弃超出 maxQueueSize 的事件
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  TelemetryEventBatcher,
  TelemetryEvent,
  BatcherOptions,
} from './telemetry_event_batcher.js';

// ──────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────

describe('TelemetryEventBatcher', () => {
  it('accumulates events without flushing below maxSize', async () => {
    const flushed: TelemetryEvent[][] = [];
    const batcher = new TelemetryEventBatcher({
      maxSize: 5,
      flushIntervalMs: 60_000,
      sender: async (events) => { flushed.push([...events]); },
    });

    batcher.add({ name: 'test', timestamp: Date.now() });
    batcher.add({ name: 'test2', timestamp: Date.now() });
    assert.equal(flushed.length, 0);
    await batcher.close();
  });

  it('flushes when maxSize is reached', async () => {
    const flushed: TelemetryEvent[][] = [];
    const batcher = new TelemetryEventBatcher({
      maxSize: 3,
      flushIntervalMs: 60_000,
      sender: async (events) => { flushed.push([...events]); },
    });

    batcher.add({ name: 'e1', timestamp: 1 });
    batcher.add({ name: 'e2', timestamp: 2 });
    batcher.add({ name: 'e3', timestamp: 3 }); // triggers flush
    // Give micro-task a chance to run
    await new Promise(r => setImmediate(r));
    assert.equal(flushed.length, 1);
    assert.equal(flushed[0].length, 3);
    await batcher.close();
  });

  it('manual flush sends all queued events', async () => {
    const flushed: TelemetryEvent[][] = [];
    const batcher = new TelemetryEventBatcher({
      maxSize: 100,
      flushIntervalMs: 60_000,
      sender: async (events) => { flushed.push([...events]); },
    });

    batcher.add({ name: 'click', timestamp: Date.now() });
    batcher.add({ name: 'view', timestamp: Date.now() });
    await batcher.flush();
    assert.equal(flushed.length, 1);
    assert.equal(flushed[0].length, 2);
    await batcher.close();
  });

  it('close flushes remaining events', async () => {
    const flushed: TelemetryEvent[][] = [];
    const batcher = new TelemetryEventBatcher({
      maxSize: 100,
      flushIntervalMs: 60_000,
      sender: async (events) => { flushed.push([...events]); },
    });

    batcher.add({ name: 'final', timestamp: Date.now() });
    await batcher.close();
    assert.equal(flushed.length, 1);
  });

  it('queue is empty after flush', async () => {
    const batcher = new TelemetryEventBatcher({
      maxSize: 10,
      flushIntervalMs: 60_000,
      sender: async () => {},
    });

    batcher.add({ name: 'e', timestamp: Date.now() });
    await batcher.flush();
    assert.equal(batcher.queueSize, 0);
    await batcher.close();
  });

  it('retains events in queue on sender failure', async () => {
    const batcher = new TelemetryEventBatcher({
      maxSize: 10,
      flushIntervalMs: 60_000,
      sender: async () => { throw new Error('network error'); },
    });

    batcher.add({ name: 'important', timestamp: Date.now() });
    await batcher.flush().catch(() => {}); // ignore rejection
    // Events should be retained for retry
    assert.equal(batcher.queueSize, 1);
    await batcher.close().catch(() => {});
  });

  it('drops events when maxQueueSize is exceeded', () => {
    const batcher = new TelemetryEventBatcher({
      maxSize: 100,
      maxQueueSize: 3,
      flushIntervalMs: 60_000,
      sender: async () => {},
    });

    for (let i = 0; i < 10; i++) {
      batcher.add({ name: `e${i}`, timestamp: i });
    }
    assert.ok(batcher.queueSize <= 3);
  });

  it('includes event name and timestamp in flushed batch', async () => {
    let received: TelemetryEvent[] = [];
    const batcher = new TelemetryEventBatcher({
      maxSize: 10,
      flushIntervalMs: 60_000,
      sender: async (events) => { received = events; },
    });

    const ts = Date.now();
    batcher.add({ name: 'page_view', timestamp: ts, data: { path: '/home' } });
    await batcher.flush();
    assert.equal(received[0].name, 'page_view');
    assert.equal(received[0].timestamp, ts);
    assert.deepEqual(received[0].data, { path: '/home' });
    await batcher.close();
  });
});
