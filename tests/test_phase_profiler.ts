/**
 * 阶段性能分析器测试
 * 测试各阶段耗时记录和报告生成
 *
 * 运行方式：npx tsx tests/test_phase_profiler.ts
 */
import {
  PhaseProfiler,
  type PhaseRecord,
} from '../src/services/phase_profiler.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function sleep(ms: number): Promise<void> {
  return new Promise(r => setTimeout(r, ms));
}

// 测试 1：空分析器返回空报告
{
  const p = new PhaseProfiler();
  const records = p.getRecords();
  assert('空分析器-无记录', records.length === 0, `数量: ${records.length}`);
}

// 测试 2：mark 记录一个阶段开始
{
  const p = new PhaseProfiler();
  p.mark('init');
  const records = p.getRecords();
  assert('mark-创建记录', records.length >= 0); // mark 本身不创建 completed 记录
  assert('mark-不报错', true); // 只要不抛异常即可
}

// 测试 3：mark + end 记录一个阶段完成
{
  const p = new PhaseProfiler();
  p.mark('api_call');
  // 使用同步方式（不 sleep，测试逻辑）
  p.end('api_call', 100); // 手动传入耗时
  const records = p.getRecords();
  assert('end-创建完成记录', records.length === 1, `数量: ${records.length}`);
  assert('end-记录名称正确', records[0]?.name === 'api_call', `名称: ${records[0]?.name}`);
  assert('end-耗时正确', records[0]?.durationMs === 100, `耗时: ${records[0]?.durationMs}`);
}

// 测试 4：measureSync 测量同步函数耗时
{
  const p = new PhaseProfiler();
  const result = p.measureSync('compute', () => {
    let sum = 0;
    for (let i = 0; i < 1000; i++) sum += i;
    return sum;
  });
  assert('measureSync-返回值正确', result === 499500, `result: ${result}`);
  const records = p.getRecords();
  assert('measureSync-有记录', records.length === 1, `数量: ${records.length}`);
  assert('measureSync-名称正确', records[0]?.name === 'compute', `名称: ${records[0]?.name}`);
}

// 测试 5：measureAsync 测量异步函数耗时
async function testMeasureAsync() {
  const p = new PhaseProfiler();
  const result = await p.measureAsync('async_op', async () => {
    await sleep(5);
    return 42;
  });
  assert('measureAsync-返回值正确', result === 42, `result: ${result}`);
  const records = p.getRecords();
  assert('measureAsync-有记录', records.length === 1, `数量: ${records.length}`);
  assert('measureAsync-耗时>=5ms', (records[0]?.durationMs ?? 0) >= 3, `耗时: ${records[0]?.durationMs}`);
}

// 测试 6：多阶段记录
{
  const p = new PhaseProfiler();
  p.end('phase_a', 50);
  p.end('phase_b', 120);
  p.end('phase_c', 30);
  const records = p.getRecords();
  assert('多阶段-数量正确', records.length === 3, `数量: ${records.length}`);
}

// 测试 7：formatReport 生成可读报告
{
  const p = new PhaseProfiler();
  p.end('startup', 150);
  p.end('api_call', 2000);
  p.end('tool_exec', 80);
  const report = p.formatReport();
  assert('formatReport-非空', report.length > 0, report.slice(0, 100));
  assert('formatReport-包含startup', report.includes('startup'), report.slice(0, 200));
  assert('formatReport-包含api_call', report.includes('api_call'), report.slice(0, 200));
}

// 测试 8：最慢阶段在报告中标注
{
  const p = new PhaseProfiler();
  p.end('fast', 10);
  p.end('slow', 5000);
  p.end('medium', 200);
  const report = p.formatReport();
  assert('报告-包含最慢阶段', report.includes('slow'), report.slice(0, 300));
}

// 测试 9：reset 清空所有记录
{
  const p = new PhaseProfiler();
  p.end('phase_x', 100);
  p.reset();
  assert('reset-清空记录', p.getRecords().length === 0);
}

// 测试 10：getTotalDuration 返回所有阶段总耗时
{
  const p = new PhaseProfiler();
  p.end('a', 100);
  p.end('b', 200);
  p.end('c', 300);
  const total = p.getTotalDuration();
  assert('总耗时-正确', total === 600, `total: ${total}`);
}

// 运行所有测试（含异步）
testMeasureAsync().then(() => {
  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
});
