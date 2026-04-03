/**
 * TDD: FpsMetricsCollector - 终端 UI FPS 性能监控
 *
 * 对应 Claude Code 的 fps_performance_monitor.ts / FpsMetricsProvider
 * 监控终端 UI 的帧率，检测卡顿、计算平均 FPS
 * 在 React/Ink 渲染循环中，每帧调用 recordFrame()
 */
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { FpsMetricsCollector } from './fps_metrics_collector.js';

describe('FpsMetricsCollector', () => {
  let collector: FpsMetricsCollector;

  beforeEach(() => {
    collector = new FpsMetricsCollector({ windowSize: 10 });
  });

  it('初始状态 getFps 返回 0', () => {
    assert.strictEqual(collector.getFps(), 0);
  });

  it('recordFrame 多次调用后可计算 FPS', () => {
    const now = Date.now();
    // 模拟 60fps：每帧约 16.7ms
    for (let i = 0; i < 10; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    const fps = collector.getFps();
    assert.ok(fps > 50 && fps < 70, `FPS 应约为 60，实际: ${fps}`);
  });

  it('recordFrame 帧间隔过长时检测为卡顿', () => {
    const now = Date.now();
    collector.recordFrame(now);
    collector.recordFrame(now + 16.7);
    collector.recordFrame(now + 16.7 + 500); // 500ms 卡顿
    assert.strictEqual(collector.hasStutter(), true);
  });

  it('正常帧率时 hasStutter 返回 false', () => {
    const now = Date.now();
    for (let i = 0; i < 5; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    assert.strictEqual(collector.hasStutter(), false);
  });

  it('getMinFps 返回窗口内最小 FPS', () => {
    const now = Date.now();
    for (let i = 0; i < 5; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    // 插入一个慢帧
    collector.recordFrame(now + 5 * 16.7 + 200);
    const minFps = collector.getMinFps();
    assert.ok(minFps < 60, `最小 FPS 应小于 60，实际: ${minFps}`);
  });

  it('getMaxFps 返回窗口内最大 FPS', () => {
    const now = Date.now();
    for (let i = 0; i < 8; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    const maxFps = collector.getMaxFps();
    assert.ok(maxFps > 50, `最大 FPS 应大于 50，实际: ${maxFps}`);
  });

  it('窗口大小限制：超过 windowSize 后旧数据被丢弃', () => {
    const now = Date.now();
    for (let i = 0; i < 15; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    // 窗口大小为 10，帧数不超过 windowSize
    assert.ok(collector.getFrameCount() <= 10);
  });

  it('reset 清空所有数据', () => {
    const now = Date.now();
    for (let i = 0; i < 5; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    collector.reset();
    assert.strictEqual(collector.getFps(), 0);
    assert.strictEqual(collector.getFrameCount(), 0);
  });

  it('getStats 返回综合统计信息', () => {
    const now = Date.now();
    for (let i = 0; i < 6; i++) {
      collector.recordFrame(now + i * 16.7);
    }
    const stats = collector.getStats();
    assert.ok('fps' in stats);
    assert.ok('minFps' in stats);
    assert.ok('maxFps' in stats);
    assert.ok('frameCount' in stats);
    assert.ok('hasStutter' in stats);
  });
});
