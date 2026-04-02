/**
 * 测试：ResponseTimeTracker - API 响应时间追踪
 *
 * Cycle 30：TTFT、总响应时间、吞吐量统计
 */

import { ResponseTimeTracker, type ResponseTiming } from '../src/services/response_time_tracker.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string): void {
  if (condition) { passed++; } else { failed++; console.error(`  FAIL: ${msg}`); }
}

function assertEq<T>(actual: T, expected: T, msg: string): void {
  if (actual === expected) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`); }
}

function assertApprox(actual: number, expected: number, tolerance: number, msg: string): void {
  if (Math.abs(actual - expected) <= tolerance) { passed++; } else { failed++; console.error(`  FAIL: ${msg} — got ${actual}, expected ~${expected}±${tolerance}`); }
}

// ── 初始状态 ──

console.log('初始状态');

{
  const tracker = new ResponseTimeTracker();
  assertEq(tracker.count(), 0, '初始为 0');
  assertEq(tracker.timings().length, 0, 'timings 为空');
}

// ── 记录完整的响应计时 ──

console.log('记录计时');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({
    ttftMs: 200,
    totalMs: 5000,
    outputTokens: 500,
  });
  tracker.record({
    ttftMs: 150,
    totalMs: 3000,
    outputTokens: 300,
  });

  assertEq(tracker.count(), 2, '2 条记录');
}

// ── startRequest/firstToken/endRequest 流式计时 ──

console.log('流式计时');

async function testStreamTiming() {
  const tracker = new ResponseTimeTracker();
  const id = tracker.startRequest();

  await new Promise(r => setTimeout(r, 20));
  tracker.firstToken(id);

  await new Promise(r => setTimeout(r, 20));
  tracker.endRequest(id, 100);

  assertEq(tracker.count(), 1, '流式计时产生 1 条记录');
  const t = tracker.timings()[0];
  assert(t.ttftMs >= 10, 'TTFT >= 10ms');
  assert(t.totalMs >= 30, 'total >= 30ms');
  assertEq(t.outputTokens, 100, 'outputTokens=100');
}

// ── endRequest 未知 ID ──

console.log('未知 ID');

{
  const tracker = new ResponseTimeTracker();
  tracker.endRequest('nonexistent', 0); // should not throw
  assertEq(tracker.count(), 0, '未知 ID 不产生记录');
}

// ── firstToken 未调用（直接 endRequest）──

console.log('跳过 firstToken');

{
  const tracker = new ResponseTimeTracker();
  const id = tracker.startRequest();
  tracker.endRequest(id, 50);

  const t = tracker.timings()[0];
  assertEq(t.ttftMs, t.totalMs, '未调用 firstToken 则 TTFT = total');
}

// ── 平均值 ──

console.log('平均值');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 100, totalMs: 2000, outputTokens: 400 });
  tracker.record({ ttftMs: 200, totalMs: 4000, outputTokens: 600 });
  tracker.record({ ttftMs: 300, totalMs: 6000, outputTokens: 500 });

  assertEq(tracker.avgTtftMs(), 200, '平均 TTFT=200');
  assertEq(tracker.avgTotalMs(), 4000, '平均 total=4000');
}

{
  const tracker = new ResponseTimeTracker();
  assertEq(tracker.avgTtftMs(), 0, '空时平均 TTFT=0');
}

// ── 吞吐量 ──

console.log('吞吐量');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 100, totalMs: 2000, outputTokens: 100 });
  // 吞吐量 = tokens / (total - ttft) * 1000
  // = 100 / 1900 * 1000 ≈ 52.6 tokens/sec
  const throughput = tracker.avgThroughput();
  assertApprox(throughput, 52.6, 1, '吞吐量约 52.6 tokens/s');
}

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 100, totalMs: 100, outputTokens: 50 });
  // total = ttft → 生成时间 = 0 → 吞吐量无穷大→ 返回 0
  assertEq(tracker.avgThroughput(), 0, 'total=ttft 吞吐量为 0');
}

// ── P50/P95 ──

console.log('P50/P95');

{
  const tracker = new ResponseTimeTracker();
  for (let i = 1; i <= 100; i++) {
    tracker.record({ ttftMs: i * 10, totalMs: i * 100, outputTokens: 100 });
  }

  const p50 = tracker.percentileTtft(50);
  assertApprox(p50, 500, 20, 'P50 TTFT ≈ 500ms');

  const p95 = tracker.percentileTtft(95);
  assertApprox(p95, 950, 20, 'P95 TTFT ≈ 950ms');
}

{
  const tracker = new ResponseTimeTracker();
  assertEq(tracker.percentileTtft(50), 0, '空时 P50=0');
}

// ── reset ──

console.log('reset');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 100, totalMs: 1000, outputTokens: 100 });
  tracker.reset();
  assertEq(tracker.count(), 0, 'reset 后为 0');
}

// ── timings 返回副本 ──

console.log('timings 副本');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 100, totalMs: 1000, outputTokens: 100 });
  const timings = tracker.timings();
  timings.push({ ttftMs: 0, totalMs: 0, outputTokens: 0, timestamp: 0 });
  assertEq(tracker.count(), 1, '外部修改不影响');
}

// ── formatSummary ──

console.log('formatSummary');

{
  const tracker = new ResponseTimeTracker();
  tracker.record({ ttftMs: 200, totalMs: 3000, outputTokens: 400 });
  tracker.record({ ttftMs: 150, totalMs: 2500, outputTokens: 300 });

  const text = tracker.formatSummary();
  assert(typeof text === 'string', '返回字符串');
  assert(text.includes('TTFT') || text.includes('首token'), '包含 TTFT 信息');
  assert(text.includes('2'), '包含轮数');
}

{
  const tracker = new ResponseTimeTracker();
  const text = tracker.formatSummary();
  assert(text.includes('0') || text.includes('暂无'), '空时有提示');
}

// ── 运行异步测试 ──

testStreamTiming().then(() => {
  console.log(`\n结果: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}).catch(e => {
  console.error('异步测试异常:', e);
  process.exit(1);
});
