/**
 * 渲染性能监控器增强版测试
 * 测试卡顿检测、性能报告、滑动窗口统计等功能
 *
 * 运行方式：npx tsx tests/test_fps_performance_monitor.ts
 */
import {
  FpsPerformanceMonitor,
  type PerformanceReport,
  JANK_THRESHOLD_MS,
  TARGET_FPS,
} from '../src/infra/fps_performance_monitor.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function near(a: number, b: number, tol = 0.5): boolean {
  return Math.abs(a - b) <= tol;
}

// 测试 1：空监控器不应有报告
{
  const m = new FpsPerformanceMonitor();
  const report = m.getReport();
  assert('空监控器-无报告', report === null, '无帧时应返回 null');
}

// 测试 2：记录正常帧，平均 FPS 约为 60
{
  const m = new FpsPerformanceMonitor();
  // 模拟 60fps：每帧约 16.67ms，共 60 帧
  for (let i = 0; i < 60; i++) {
    m.recordFrame(16.67);
  }
  const report = m.getReport();
  assert('60fps-有报告', report !== null, '有帧时应有报告');
  assert('60fps-平均接近60', near(report!.averageFps, 60, 5), `averageFps=${report!.averageFps}`);
  assert('60fps-无卡顿', report!.jankCount === 0, `jankCount=${report!.jankCount}`);
  assert('60fps-帧数正确', report!.totalFrames === 60, `totalFrames=${report!.totalFrames}`);
}

// 测试 3：卡顿帧检测（单帧 > 阈值时，jankCount 增加）
{
  const m = new FpsPerformanceMonitor();
  for (let i = 0; i < 10; i++) m.recordFrame(16.67);
  m.recordFrame(200); // 严重卡顿帧
  m.recordFrame(150); // 另一个卡顿帧
  for (let i = 0; i < 10; i++) m.recordFrame(16.67);
  const report = m.getReport();
  assert('卡顿检测-有卡顿', report!.jankCount >= 2, `jankCount=${report!.jankCount}`);
  assert('卡顿检测-最坏帧时长', report!.worstFrameMs >= 200, `worstFrameMs=${report!.worstFrameMs}`);
}

// 测试 4：JANK_THRESHOLD_MS 导出正确
{
  assert('常量-JANK_THRESHOLD_MS大于0', JANK_THRESHOLD_MS > 0, `值=${JANK_THRESHOLD_MS}`);
  assert('常量-TARGET_FPS=60', TARGET_FPS === 60, `值=${TARGET_FPS}`);
}

// 测试 5：1% low FPS 计算（最慢 1% 帧）
{
  const m = new FpsPerformanceMonitor();
  // 100 帧：99 帧 16ms，1 帧 100ms
  for (let i = 0; i < 99; i++) m.recordFrame(16);
  m.recordFrame(100);
  const report = m.getReport();
  // low1PctFps = 1000/100 = 10 fps
  assert('1%lowFps-计算正确', near(report!.low1PctFps, 10, 2), `low1PctFps=${report!.low1PctFps}`);
}

// 测试 6：isSmooth 在高 FPS 时为 true
{
  const m = new FpsPerformanceMonitor();
  for (let i = 0; i < 60; i++) m.recordFrame(16.67);
  const report = m.getReport();
  assert('高FPS-isSmooth=true', report!.isSmooth === true, `isSmooth=${report!.isSmooth}`);
}

// 测试 7：isSmooth 在低 FPS 时为 false
{
  const m = new FpsPerformanceMonitor();
  // 低 FPS：每帧 100ms → 约 10fps
  for (let i = 0; i < 20; i++) m.recordFrame(100);
  const report = m.getReport();
  assert('低FPS-isSmooth=false', report!.isSmooth === false, `isSmooth=${report!.isSmooth}, averageFps=${report!.averageFps}`);
}

// 测试 8：reset 后清空所有记录
{
  const m = new FpsPerformanceMonitor();
  for (let i = 0; i < 30; i++) m.recordFrame(16.67);
  m.reset();
  const report = m.getReport();
  assert('reset后-无报告', report === null, '重置后应无报告');
}

// 测试 9：formatReport 返回非空字符串
{
  const m = new FpsPerformanceMonitor();
  for (let i = 0; i < 30; i++) m.recordFrame(16.67);
  m.recordFrame(200); // 一个卡顿帧
  const text = m.formatReport();
  assert('formatReport-非空', text.length > 0, text);
  assert('formatReport-包含FPS', text.includes('FPS') || text.includes('fps'), text);
}

// 测试 10：卡顿率（jankRate）计算正确
{
  const m = new FpsPerformanceMonitor();
  for (let i = 0; i < 90; i++) m.recordFrame(16.67); // 正常帧
  for (let i = 0; i < 10; i++) m.recordFrame(200);   // 10 个卡顿帧
  const report = m.getReport();
  // jankRate = 10/100 = 0.1
  assert('卡顿率-正确', near(report!.jankRate, 0.1, 0.02), `jankRate=${report!.jankRate}`);
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
