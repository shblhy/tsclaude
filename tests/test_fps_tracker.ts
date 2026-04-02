/**
 * 测试：fps_tracker - FPS 帧率追踪器
 *
 * Cycle 68：record、getMetrics、averageFps、low1PctFps、边界情况
 */

import { FpsTracker } from '../src/infra/fps_tracker.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

// ── 空追踪器 ──

console.log('空追踪器');

{
  const tracker = new FpsTracker();
  assertEq(tracker.getMetrics(), undefined, '无帧数据返回 undefined');
}

// ── 单帧 ──

console.log('单帧');

{
  const tracker = new FpsTracker();
  tracker.record(16);
  // 只有一帧时 firstRender === lastRender，totalTime = 0
  assertEq(tracker.getMetrics(), undefined, '单帧 totalTime=0 返回 undefined');
}

// ── 多帧基本指标 ──

console.log('多帧指标');

{
  const tracker = new FpsTracker();

  // 模拟多帧，加延迟确保 firstRender !== lastRender
  tracker.record(16);

  // 手动等待一小段时间
  const start = performance.now();
  while (performance.now() - start < 20) { /* busy wait */ }

  tracker.record(16);
  tracker.record(16);

  const metrics = tracker.getMetrics();
  assert(metrics !== undefined, '有指标');
  if (metrics) {
    assert(metrics.averageFps > 0, 'averageFps > 0');
    assert(metrics.low1PctFps > 0, 'low1PctFps > 0');
    assert(typeof metrics.averageFps === 'number', 'averageFps 是数字');
    assert(typeof metrics.low1PctFps === 'number', 'low1PctFps 是数字');
  }
}

// ── low1Pct 计算逻辑 ──

console.log('low1Pct 计算');

{
  const tracker = new FpsTracker();

  tracker.record(10);
  const start = performance.now();
  while (performance.now() - start < 10) {}

  // 添加一个慢帧
  tracker.record(100);

  const start2 = performance.now();
  while (performance.now() - start2 < 10) {}
  tracker.record(10);

  const metrics = tracker.getMetrics();
  assert(metrics !== undefined, '有指标');
  if (metrics) {
    // low1Pct 基于最慢的帧（100ms），所以 1000/100 = 10 FPS
    assertEq(metrics.low1PctFps, 10, '最慢帧 100ms → 10 FPS');
  }
}

// ── 精度（四舍五入到 2 位） ──

console.log('精度');

{
  const tracker = new FpsTracker();
  tracker.record(33);
  const start = performance.now();
  while (performance.now() - start < 15) {}
  tracker.record(33);

  const metrics = tracker.getMetrics();
  if (metrics) {
    // 检查是否四舍五入到 2 位小数
    const fpsStr = metrics.averageFps.toString();
    const dotIdx = fpsStr.indexOf('.');
    if (dotIdx >= 0) {
      const decimals = fpsStr.length - dotIdx - 1;
      assert(decimals <= 2, 'averageFps 最多 2 位小数');
    } else {
      assert(true, '整数也算 2 位小数内');
    }
  }
}

// ── 结果 ──

console.log(`\n结果: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
