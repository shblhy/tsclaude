/**
 * 测试：Cron 表达式解析器
 *
 * 对应 Claude Code 的 cron.ts
 * 5 字段 cron 解析 + 下次执行时间计算 + 人类可读描述
 *
 * 运行方式：npx tsx tests/test_cron.ts
 */
import {
  parseCronExpression,
  computeNextCronRun,
  cronToHuman,
} from '../src/infra/cron.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// parseCronExpression 基本
// ============================================================
{
  const r = parseCronExpression('* * * * *');
  test('parse * * * * * minute', r !== null && r.minute.length === 60);
  test('parse * * * * * hour', r !== null && r.hour.length === 24);
  test('parse * * * * * dom', r !== null && r.dayOfMonth.length === 31);
  test('parse * * * * * month', r !== null && r.month.length === 12);
  test('parse * * * * * dow', r !== null && r.dayOfWeek.length === 7);
}

// ============================================================
// parseCronExpression 具体值
// ============================================================
{
  const r = parseCronExpression('30 9 * * *');
  test('parse 30 9 minute', r !== null && r.minute.length === 1 && r.minute[0] === 30);
  test('parse 30 9 hour', r !== null && r.hour.length === 1 && r.hour[0] === 9);
}

// ============================================================
// parseCronExpression step
// ============================================================
{
  const r = parseCronExpression('*/5 * * * *');
  test('parse */5 minute', r !== null && r.minute.length === 12);
  test('parse */5 包含 0', r !== null && r.minute[0] === 0);
  test('parse */5 包含 55', r !== null && r.minute[r.minute.length - 1] === 55);
}

// ============================================================
// parseCronExpression range
// ============================================================
{
  const r = parseCronExpression('0 9-17 * * *');
  test('parse 9-17 hour', r !== null && r.hour.length === 9);
  test('parse 9-17 起始', r !== null && r.hour[0] === 9);
  test('parse 9-17 结束', r !== null && r.hour[r.hour.length - 1] === 17);
}

// ============================================================
// parseCronExpression list
// ============================================================
{
  const r = parseCronExpression('0 0 1,15 * *');
  test('parse 1,15 dom', r !== null && r.dayOfMonth.length === 2);
  test('parse 1,15 值', r !== null && r.dayOfMonth[0] === 1 && r.dayOfMonth[1] === 15);
}

// ============================================================
// parseCronExpression weekday
// ============================================================
{
  const r = parseCronExpression('0 9 * * 1-5');
  test('parse 1-5 dow', r !== null && r.dayOfWeek.length === 5);
  test('parse 1-5 周一到周五', r !== null && r.dayOfWeek[0] === 1 && r.dayOfWeek[4] === 5);
}

// ============================================================
// parseCronExpression 星期天别名 7→0
// ============================================================
{
  const r = parseCronExpression('0 0 * * 7');
  test('parse dow 7→0', r !== null && r.dayOfWeek.length === 1 && r.dayOfWeek[0] === 0);
}

// ============================================================
// parseCronExpression 无效
// ============================================================
{
  test('parse 无效字段数', parseCronExpression('* * *') === null);
  test('parse 超出范围', parseCronExpression('60 * * * *') === null);
  test('parse 空字符串', parseCronExpression('') === null);
  test('parse 非数字', parseCronExpression('a b c d e') === null);
}

// ============================================================
// computeNextCronRun 每分钟
// ============================================================
{
  const fields = parseCronExpression('* * * * *')!;
  const from = new Date(2024, 0, 1, 12, 0, 0);
  const next = computeNextCronRun(fields, from);
  test('next * * * * * 不为 null', next !== null);
  test('next * * * * * 1 分钟后', next !== null && next.getMinutes() === 1);
}

// ============================================================
// computeNextCronRun 具体时间
// ============================================================
{
  const fields = parseCronExpression('30 9 * * *')!;
  const from = new Date(2024, 0, 1, 8, 0, 0);
  const next = computeNextCronRun(fields, from);
  test('next 30 9 当天', next !== null && next.getHours() === 9 && next.getMinutes() === 30);
}

// ============================================================
// computeNextCronRun 已过时间跳到明天
// ============================================================
{
  const fields = parseCronExpression('30 9 * * *')!;
  const from = new Date(2024, 0, 1, 10, 0, 0);
  const next = computeNextCronRun(fields, from);
  test('next 过了跳明天', next !== null && next.getDate() === 2);
}

// ============================================================
// computeNextCronRun 每5分钟
// ============================================================
{
  const fields = parseCronExpression('*/5 * * * *')!;
  const from = new Date(2024, 0, 1, 12, 3, 0);
  const next = computeNextCronRun(fields, from);
  test('next */5 下一个5分钟', next !== null && next.getMinutes() === 5);
}

// ============================================================
// computeNextCronRun 月初
// ============================================================
{
  const fields = parseCronExpression('0 0 1 * *')!;
  const from = new Date(2024, 0, 2, 0, 0, 0);
  const next = computeNextCronRun(fields, from);
  test('next 月初 下个月', next !== null && next.getMonth() === 1 && next.getDate() === 1);
}

// ============================================================
// cronToHuman 每分钟
// ============================================================
{
  test('human */1', cronToHuman('*/1 * * * *') === 'Every minute');
  test('human */5', cronToHuman('*/5 * * * *') === 'Every 5 minutes');
}

// ============================================================
// cronToHuman 每小时
// ============================================================
{
  test('human 0 * * * *', cronToHuman('0 * * * *') === 'Every hour');
  test('human 30 * * * *', cronToHuman('30 * * * *') === 'Every hour at :30');
}

// ============================================================
// cronToHuman 每 N 小时
// ============================================================
{
  const result = cronToHuman('0 */2 * * *');
  test('human */2 hours', result === 'Every 2 hours');
}

// ============================================================
// cronToHuman 每天
// ============================================================
{
  const result = cronToHuman('30 9 * * *');
  test('human daily', result.startsWith('Every day at'));
}

// ============================================================
// cronToHuman 工作日
// ============================================================
{
  const result = cronToHuman('0 9 * * 1-5');
  test('human weekdays', result.startsWith('Weekdays at'));
}

// ============================================================
// cronToHuman 不可解析
// ============================================================
{
  test('human 原样返回', cronToHuman('invalid') === 'invalid');
}

// ============================================================
// range + step
// ============================================================
{
  const r = parseCronExpression('0 9-17/2 * * *');
  test('parse range+step', r !== null && r.hour.length === 5);
  test('parse range+step 值', r !== null && JSON.stringify(r.hour) === '[9,11,13,15,17]');
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nCron tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
