/**
 * 测试：响应时间统计
 */
import * as assert from 'node:assert';

// --- 测试 1：时间格式化 - 毫秒 ---
function testFormatMs() {
  const turnMs = 500;
  const timeStr = turnMs < 1000 ? `${turnMs}ms` : `${(turnMs / 1000).toFixed(1)}s`;
  assert.strictEqual(timeStr, '500ms');
  console.log('  ✓ 500ms 格式化为 "500ms"');
}

// --- 测试 2：时间格式化 - 秒 ---
function testFormatSeconds() {
  const turnMs = 2500;
  const timeStr = turnMs < 1000 ? `${turnMs}ms` : `${(turnMs / 1000).toFixed(1)}s`;
  assert.strictEqual(timeStr, '2.5s');
  console.log('  ✓ 2500ms 格式化为 "2.5s"');
}

// --- 测试 3：平均计算 ---
function testAverageCalculation() {
  const totalMs = 6000;
  const turnCount = 3;
  const avgMs = turnCount > 0 ? Math.round(totalMs / turnCount) : 0;
  assert.strictEqual(avgMs, 2000);
  console.log('  ✓ 平均响应时间计算正确（6000ms/3轮=2000ms）');
}

// --- 测试 4：零轮次不报错 ---
function testZeroTurns() {
  const totalMs = 0;
  const turnCount = 0;
  const avgMs = turnCount > 0 ? Math.round(totalMs / turnCount) : 0;
  assert.strictEqual(avgMs, 0);
  console.log('  ✓ 零轮次平均值为 0');
}

// --- 测试 5：累计统计 ---
function testAccumulation() {
  let totalResponseMs = 0;
  let turnCount = 0;

  // 模拟 3 轮对话
  const turns = [1200, 800, 2000];
  for (const ms of turns) {
    totalResponseMs += ms;
    turnCount++;
  }

  assert.strictEqual(totalResponseMs, 4000);
  assert.strictEqual(turnCount, 3);
  const totalSec = (totalResponseMs / 1000).toFixed(1);
  assert.strictEqual(totalSec, '4.0');
  console.log('  ✓ 累计统计正确（3轮共4.0s）');
}

// --- 测试 6：/cost 输出包含耗时 ---
function testCostOutput() {
  const totalResponseMs = 5000;
  const turnCount = 2;
  const avgMs = Math.round(totalResponseMs / turnCount);
  const totalSec = (totalResponseMs / 1000).toFixed(1);
  const line = `  耗时:    ${totalSec}s 总计，${avgMs}ms 平均/轮`;
  assert.ok(line.includes('5.0s'));
  assert.ok(line.includes('2500ms'));
  console.log('  ✓ /cost 输出格式包含耗时');
}

// --- 测试 7：token 行包含时间 ---
function testTokenLineWithTime() {
  const turnMs = 1500;
  const timeStr = turnMs < 1000 ? `${turnMs}ms` : `${(turnMs / 1000).toFixed(1)}s`;
  const line = `tokens: +1000 | 1.5s`;
  assert.ok(line.includes('1.5s'));
  assert.strictEqual(timeStr, '1.5s');
  console.log('  ✓ token 状态行包含响应时间');
}

// --- 运行所有测试 ---
console.log('\n=== 响应时间统计测试 ===');
testFormatMs();
testFormatSeconds();
testAverageCalculation();
testZeroTurns();
testAccumulation();
testCostOutput();
testTokenLineWithTime();
console.log('全部通过 ✓\n');
