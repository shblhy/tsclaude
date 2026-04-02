/**
 * 测试：formatBriefTimestamp 智能时间戳
 *
 * 对应 Claude Code 的 formatBriefTimestamp.ts
 *
 * 运行方式：npx tsx tests/test_brief_timestamp.ts
 */
import { formatBriefTimestamp } from '../src/infra/format_utils.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// 无效输入
// ============================================================
{
  test('无效 ISO 返回空', formatBriefTimestamp('not-a-date') === '');
  test('空字符串返回空', formatBriefTimestamp('') === '');
}

// ============================================================
// 当天 — 只显示时间
// ============================================================
{
  const now = new Date(2024, 5, 15, 14, 0, 0); // June 15, 2pm
  const sameDay = new Date(2024, 5, 15, 9, 30, 0); // same day 9:30am
  const result = formatBriefTimestamp(sameDay.toISOString(), now);
  test('当天返回非空', result.length > 0);
  test('当天包含 30', result.includes('30')); // minute
  // 不应包含星期名或月份
  test('当天不含星期', !result.includes('Saturday') && !result.includes('Monday'));
}

// ============================================================
// 3天前 — 显示星期 + 时间
// ============================================================
{
  const now = new Date(2024, 5, 15, 14, 0, 0); // Saturday June 15
  const threeDaysAgo = new Date(2024, 5, 12, 10, 15, 0); // Wednesday June 12
  const result = formatBriefTimestamp(threeDaysAgo.toISOString(), now);
  test('3天前返回非空', result.length > 0);
  test('3天前包含星期', result.includes('Wednesday'));
  test('3天前包含分钟', result.includes('15'));
}

// ============================================================
// 6天前 — 仍然只显示星期 + 时间
// ============================================================
{
  const now = new Date(2024, 5, 15, 14, 0, 0);
  const sixDaysAgo = new Date(2024, 5, 9, 16, 45, 0); // Sunday June 9
  const result = formatBriefTimestamp(sixDaysAgo.toISOString(), now);
  test('6天前包含星期', result.includes('Sunday'));
}

// ============================================================
// 7天前或更早 — 显示星期 + 月 + 日 + 时间
// ============================================================
{
  const now = new Date(2024, 5, 15, 14, 0, 0);
  const twoWeeksAgo = new Date(2024, 5, 1, 10, 0, 0); // Saturday June 1
  const result = formatBriefTimestamp(twoWeeksAgo.toISOString(), now);
  test('14天前返回非空', result.length > 0);
  test('14天前包含月份', result.includes('Jun'));
  test('14天前包含日期', result.includes('1'));
}

// ============================================================
// 未来时间（daysAgo < 0）— 显示完整格式
// ============================================================
{
  const now = new Date(2024, 5, 15, 14, 0, 0);
  const future = new Date(2024, 5, 20, 10, 0, 0);
  const result = formatBriefTimestamp(future.toISOString(), now);
  test('未来时间返回非空', result.length > 0);
  // daysAgo 为负数，不会匹配 0 或 < 7 的正数条件，落入完整格式
  test('未来时间包含月份', result.includes('Jun'));
}

// ============================================================
// 精确时间边界 — 刚好在午夜
// ============================================================
{
  const now = new Date(2024, 5, 15, 0, 0, 0); // midnight
  const justBefore = new Date(2024, 5, 14, 23, 59, 0); // yesterday 23:59
  const result = formatBriefTimestamp(justBefore.toISOString(), now);
  test('昨天 23:59 包含星期', result.includes('Friday'));
}

// ============================================================
// 跨年时间
// ============================================================
{
  const now = new Date(2024, 0, 5, 12, 0, 0); // Jan 5
  const lastYear = new Date(2023, 11, 20, 10, 0, 0); // Dec 20 last year
  const result = formatBriefTimestamp(lastYear.toISOString(), now);
  test('跨年返回非空', result.length > 0);
  test('跨年包含 Dec', result.includes('Dec'));
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nBriefTimestamp tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
