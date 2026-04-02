/**
 * Token 消耗速率分析器测试
 * 测试每轮 token 消耗跟踪、剩余轮数预测和压缩时机提醒
 *
 * 运行方式：npx tsx tests/test_token_velocity.ts
 */
import {
  TokenVelocityTracker,
  type VelocityReport,
} from '../src/services/token_velocity.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function near(a: number, b: number, tol: number): boolean {
  return Math.abs(a - b) <= tol;
}

// 测试 1：空追踪器无速率数据
{
  const tracker = new TokenVelocityTracker(200000);
  const report = tracker.getReport();
  assert('空追踪器-无报告', report === null, `report: ${report}`);
}

// 测试 2：记录一轮后有速率数据
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(5000, 1000);
  const report = tracker.getReport();
  assert('单轮-有报告', report !== null, '期望非 null');
}

// 测试 3：平均每轮消耗计算正确
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(4000, 1000); // 总消耗 5000
  tracker.recordTurn(6000, 2000); // 总消耗 8000
  tracker.recordTurn(5000, 1500); // 总消耗 6500
  // 三轮平均 = (5000 + 8000 + 6500) / 3 ≈ 6500
  const report = tracker.getReport();
  assert('平均消耗-计算正确', near(report!.avgTokensPerTurn, 6500, 500),
    `avg: ${report!.avgTokensPerTurn}`);
}

// 测试 4：当前总使用量追踪
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(3000, 500);
  tracker.recordTurn(4000, 800);
  const report = tracker.getReport();
  // 总量 = (3000+500) + (4000+800) = 8300
  assert('总使用量-正确', report!.totalTokensUsed === 8300, `total: ${report!.totalTokensUsed}`);
}

// 测试 5：剩余轮数预测（基于平均速率）
{
  const tracker = new TokenVelocityTracker(100000);
  // 每轮消耗 10000 tokens
  for (let i = 0; i < 5; i++) {
    tracker.recordTurn(8000, 2000);
  }
  // 已用 50000，剩余 50000，平均每轮 10000 → 预测还剩 5 轮
  const report = tracker.getReport();
  assert('剩余轮数-预测正确', near(report!.estimatedTurnsLeft, 5, 2),
    `estimatedTurnsLeft: ${report!.estimatedTurnsLeft}`);
}

// 测试 6：使用率百分比正确
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(30000, 10000); // 总 40000 / 200000 = 20%
  const report = tracker.getReport();
  assert('使用率-20%', near(report!.usagePercent, 20, 1), `usagePercent: ${report!.usagePercent}`);
}

// 测试 7：shouldWarnCompaction 在使用率高时为 true
{
  const tracker = new TokenVelocityTracker(100000);
  // 使用 80000 tokens = 80%
  tracker.recordTurn(70000, 10000);
  const report = tracker.getReport();
  assert('高使用率-应压缩警告', report!.shouldWarnCompaction === true,
    `usagePercent: ${report!.usagePercent}`);
}

// 测试 8：shouldWarnCompaction 在使用率低时为 false
{
  const tracker = new TokenVelocityTracker(100000);
  tracker.recordTurn(5000, 1000);
  const report = tracker.getReport();
  assert('低使用率-无警告', report!.shouldWarnCompaction === false,
    `usagePercent: ${report!.usagePercent}`);
}

// 测试 9：getReport 包含 turnCount
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(1000, 200);
  tracker.recordTurn(1500, 300);
  tracker.recordTurn(2000, 400);
  const report = tracker.getReport();
  assert('轮次计数-正确', report!.turnCount === 3, `turnCount: ${report!.turnCount}`);
}

// 测试 10：reset 清空追踪数据
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(10000, 2000);
  tracker.reset();
  assert('reset-无报告', tracker.getReport() === null);
}

// 测试 11：剩余 token 超级少时 estimatedTurnsLeft 为 0
{
  const tracker = new TokenVelocityTracker(10000);
  // 使用 9500 tokens
  tracker.recordTurn(8000, 1500);
  const report = tracker.getReport();
  assert('几乎用完-剩余轮数≤1', (report!.estimatedTurnsLeft ?? 0) <= 1,
    `estimatedTurnsLeft: ${report!.estimatedTurnsLeft}`);
}

// 测试 12：formatReport 生成可读文本
{
  const tracker = new TokenVelocityTracker(200000);
  tracker.recordTurn(10000, 2000);
  tracker.recordTurn(12000, 3000);
  const text = tracker.formatReport();
  assert('格式化-非空', text.length > 0, text.slice(0, 50));
  assert('格式化-包含token', text.toLowerCase().includes('token'), text.slice(0, 200));
}

console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
