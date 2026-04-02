/**
 * 时间范围解析器测试
 * 解析自然语言时间表达式为时间戳范围
 *
 * 运行方式：npx tsx tests/test_time_range_parser.ts
 */
import {
  TimeRangeParser,
  type TimeRange,
} from '../src/services/time_range_parser.js';

let passed = 0;
let failed = 0;

function assert(label: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${label}`); passed++; }
  else    { console.log(`  FAIL ${label}${detail ? ': ' + detail : ''}`); failed++; }
}

function runTests() {
  const now = Date.now();

  // 测试 1：last 7 days
  {
    const range = TimeRangeParser.parse('last 7 days');
    assert('last 7 days-有结果', range !== null);
    const daysDiff = (now - range!.start) / (1000 * 60 * 60 * 24);
    assert('last 7 days-约7天', Math.abs(daysDiff - 7) < 1, `days=${daysDiff}`);
  }

  // 测试 2：last 24 hours
  {
    const range = TimeRangeParser.parse('last 24 hours');
    assert('last 24 hours-有结果', range !== null);
    const hoursDiff = (now - range!.start) / (1000 * 60 * 60);
    assert('last 24 hours-约24小时', Math.abs(hoursDiff - 24) < 1, `hours=${hoursDiff}`);
  }

  // 测试 3：last week
  {
    const range = TimeRangeParser.parse('last week');
    assert('last week-有结果', range !== null);
    const daysDiff = (now - range!.start) / (1000 * 60 * 60 * 24);
    assert('last week-约7天', Math.abs(daysDiff - 7) < 1);
  }

  // 测试 4：last month
  {
    const range = TimeRangeParser.parse('last month');
    assert('last month-有结果', range !== null);
    const daysDiff = (now - range!.start) / (1000 * 60 * 60 * 24);
    assert('last month-约30天', Math.abs(daysDiff - 30) < 2, `days=${daysDiff}`);
  }

  // 测试 5：today
  {
    const range = TimeRangeParser.parse('today');
    assert('today-有结果', range !== null);
    const start = new Date(range!.start);
    const end = new Date(range!.end);
    assert('today-start是今天0点', start.getHours() === 0 && start.getMinutes() === 0);
    assert('today-end是现在', Math.abs(end.getTime() - now) < 1000);
  }

  // 测试 6：yesterday
  {
    const range = TimeRangeParser.parse('yesterday');
    assert('yesterday-有结果', range !== null);
    const daysDiff = (now - range!.start) / (1000 * 60 * 60 * 24);
    assert('yesterday-约1-2天前', daysDiff >= 1 && daysDiff <= 2, `days=${daysDiff}`);
  }

  // 测试 7：this week
  {
    const range = TimeRangeParser.parse('this week');
    assert('this week-有结果', range !== null);
    const start = new Date(range!.start);
    assert('this week-start是本周一', start.getDay() === 1 || start.getDay() === 0);
  }

  // 测试 8：无效表达式返回 null
  {
    const range = TimeRangeParser.parse('invalid expression');
    assert('无效-返回null', range === null);
  }

  // 测试 9：last 30 minutes
  {
    const range = TimeRangeParser.parse('last 30 minutes');
    assert('last 30 minutes-有结果', range !== null);
    const minDiff = (now - range!.start) / (1000 * 60);
    assert('last 30 minutes-约30分钟', Math.abs(minDiff - 30) < 1, `min=${minDiff}`);
  }

  // 测试 10：end 总是 <= now
  {
    const range = TimeRangeParser.parse('last 7 days');
    assert('end<=now', range !== null && range.end <= now + 1000); // 允许 1s 误差
  }

  console.log(`\n结果: ${passed} 通过, ${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
