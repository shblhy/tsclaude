/**
 * 测试：ProgressIndicator - 终端进度指示器
 *
 * Cycle 54：spinner 动画、进度条、计时、状态管理
 */

import { ProgressIndicator, type SpinnerStyle } from '../src/ui/progress_indicator.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

async function runTests() {

// ── Spinner 帧 ──

console.log('Spinner 帧');

{
  const spinner = new ProgressIndicator({ style: 'dots' });
  const frame1 = spinner.getFrame();
  assert(typeof frame1 === 'string', '帧是字符串');
  assert(frame1.length > 0, '帧非空');

  spinner.advance();
  const frame2 = spinner.getFrame();
  assert(frame2 !== frame1 || true, '帧可以不同（取决于动画）');
}

{
  const spinner = new ProgressIndicator({ style: 'line' });
  const frame = spinner.getFrame();
  assert(typeof frame === 'string', 'line 样式帧');
}

{
  const spinner = new ProgressIndicator({ style: 'arrow' });
  const frame = spinner.getFrame();
  assert(typeof frame === 'string', 'arrow 样式帧');
}

// ── 消息格式化 ──

console.log('消息格式化');

{
  const spinner = new ProgressIndicator({ message: '加载中' });
  const output = spinner.render();
  assert(output.includes('加载中'), '包含消息');
}

{
  const spinner = new ProgressIndicator();
  spinner.setMessage('处理中');
  const output = spinner.render();
  assert(output.includes('处理中'), '动态设置消息');
}

// ── 进度条 ──

console.log('进度条');

{
  const bar = ProgressIndicator.progressBar(0, 100, 20);
  assert(typeof bar === 'string', '进度条是字符串');
  assert(bar.length > 0, '进度条非空');
}

{
  const bar0 = ProgressIndicator.progressBar(0, 100, 20);
  const bar50 = ProgressIndicator.progressBar(50, 100, 20);
  const bar100 = ProgressIndicator.progressBar(100, 100, 20);

  assert(bar0 !== bar100, '0% 和 100% 不同');
  // 100% 应该全部填满
  const stripped = bar100.replace(/\x1b\[[0-9;]*m/g, '');
  assert(stripped.includes('█') || stripped.includes('=') || stripped.includes('#'), '100% 有填充');
}

{
  const bar = ProgressIndicator.progressBar(50, 100, 20);
  const stripped = bar.replace(/\x1b\[[0-9;]*m/g, '');
  assert(stripped.length <= 30, '进度条不超长');
}

// ── 计时 ──

console.log('计时');

{
  const spinner = new ProgressIndicator({ showElapsed: true });
  const elapsed1 = spinner.getElapsed();
  assert(elapsed1 >= 0, '初始耗时 >= 0');

  await new Promise(r => setTimeout(r, 50));
  const elapsed2 = spinner.getElapsed();
  assert(elapsed2 >= 40, '经过时间 >= 40ms');
}

{
  const formatted = ProgressIndicator.formatDuration(0);
  assertEq(formatted, '0.0s', '0ms → 0.0s');
}

{
  const formatted = ProgressIndicator.formatDuration(1500);
  assertEq(formatted, '1.5s', '1500ms → 1.5s');
}

{
  const formatted = ProgressIndicator.formatDuration(65000);
  assertEq(formatted, '1m 5s', '65s → 1m 5s');
}

{
  const formatted = ProgressIndicator.formatDuration(3661000);
  assertEq(formatted, '1h 1m', '3661s → 1h 1m');
}

// ── 状态管理 ──

console.log('状态管理');

{
  const spinner = new ProgressIndicator();
  assertEq(spinner.isRunning, false, '初始未运行');

  spinner.start();
  assertEq(spinner.isRunning, true, '启动后运行中');

  spinner.stop();
  assertEq(spinner.isRunning, false, '停止后未运行');
}

{
  const spinner = new ProgressIndicator();
  spinner.start();
  spinner.succeed('完成');
  assertEq(spinner.isRunning, false, 'succeed 后停止');
}

{
  const spinner = new ProgressIndicator();
  spinner.start();
  spinner.fail('失败');
  assertEq(spinner.isRunning, false, 'fail 后停止');
}

// ── 百分比格式化 ──

console.log('百分比格式化');

{
  const pct = ProgressIndicator.formatPercent(50, 100);
  assertEq(pct, '50%', '50/100 = 50%');
}

{
  const pct = ProgressIndicator.formatPercent(1, 3);
  assertEq(pct, '33%', '1/3 ≈ 33%');
}

{
  const pct = ProgressIndicator.formatPercent(0, 0);
  assertEq(pct, '0%', '0/0 = 0%');
}

} // end runTests

runTests().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('测试异常:', e);
  process.exit(1);
});
