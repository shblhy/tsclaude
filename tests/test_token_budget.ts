/**
 * 测试：Token Budget 解析器
 *
 * 对应 Claude Code 的 tokenBudget.ts
 * 解析用户的 token 预算请求如 "+500k"、"use 2M tokens"
 *
 * 运行方式：npx tsx tests/test_token_budget.ts
 */
import {
  parseTokenBudget,
  findTokenBudgetPositions,
  getBudgetContinuationMessage,
} from '../src/services/token_budget.js';

let passed = 0;
let failed = 0;

function test(name: string, ok: boolean, detail?: string) {
  if (ok) { console.log(`  ok ${name}`); passed++; }
  else    { console.log(`  FAIL ${name}${detail ? ': ' + detail : ''}`); failed++; }
}

// ============================================================
// Test 1: parseTokenBudget 简写开头
// ============================================================
{
  test('+500k', parseTokenBudget('+500k') === 500_000);
  test('+1m', parseTokenBudget('+1m') === 1_000_000);
  test('+2M', parseTokenBudget('+2M') === 2_000_000);
  test('+1.5k', parseTokenBudget('+1.5k') === 1_500);
  test('+0.5m', parseTokenBudget('+0.5m') === 500_000);
  test('+1b', parseTokenBudget('+1b') === 1_000_000_000);
}

// ============================================================
// Test 2: parseTokenBudget 简写开头带空格
// ============================================================
{
  test('  +500k 带前导空格', parseTokenBudget('  +500k') === 500_000);
  test('+500k 后面有文本', parseTokenBudget('+500k please continue') === 500_000);
}

// ============================================================
// Test 3: parseTokenBudget 简写结尾
// ============================================================
{
  test('结尾 +500k', parseTokenBudget('please continue +500k') === 500_000);
  test('结尾 +1m.', parseTokenBudget('keep working +1m.') === 1_000_000);
  test('结尾 +2M!', parseTokenBudget('do more +2M!') === 2_000_000);
}

// ============================================================
// Test 4: parseTokenBudget verbose 格式
// ============================================================
{
  test('use 500k tokens', parseTokenBudget('use 500k tokens') === 500_000);
  test('spend 2M tokens', parseTokenBudget('spend 2M tokens') === 2_000_000);
  test('use 1.5m token', parseTokenBudget('use 1.5m token') === 1_500_000);
}

// ============================================================
// Test 5: parseTokenBudget verbose 格式在中间
// ============================================================
{
  test('中间 verbose', parseTokenBudget('please use 500k tokens for this task') === 500_000);
}

// ============================================================
// Test 6: parseTokenBudget 无匹配
// ============================================================
{
  test('普通文本', parseTokenBudget('hello world') === null);
  test('无前缀数字', parseTokenBudget('500k') === null);
  test('空字符串', parseTokenBudget('') === null);
  test('只有 +', parseTokenBudget('+') === null);
}

// ============================================================
// Test 7: findTokenBudgetPositions 开头
// ============================================================
{
  const positions = findTokenBudgetPositions('+500k do something');
  test('开头位置数量', positions.length === 1);
  test('开头位置 start', positions[0]?.start === 0);
}

// ============================================================
// Test 8: findTokenBudgetPositions 结尾
// ============================================================
{
  const positions = findTokenBudgetPositions('continue +500k');
  test('结尾位置数量', positions.length === 1);
}

// ============================================================
// Test 9: findTokenBudgetPositions verbose
// ============================================================
{
  const positions = findTokenBudgetPositions('please use 500k tokens for this');
  test('verbose 位置数量', positions.length === 1);
  test('verbose 位置包含文本', 'please use 500k tokens for this'.substring(positions[0]!.start, positions[0]!.end).includes('500k'));
}

// ============================================================
// Test 10: findTokenBudgetPositions 无匹配
// ============================================================
{
  const positions = findTokenBudgetPositions('hello world');
  test('无匹配位置为空', positions.length === 0);
}

// ============================================================
// Test 11: findTokenBudgetPositions 不重复计数
// ============================================================
{
  // "+500k" 同时匹配开头和结尾规则，不应重复
  const positions = findTokenBudgetPositions('+500k');
  test('不重复计数', positions.length === 1);
}

// ============================================================
// Test 12: getBudgetContinuationMessage
// ============================================================
{
  const msg = getBudgetContinuationMessage(50, 250_000, 500_000);
  test('continuation 有百分比', msg.includes('50%'));
  test('continuation 有 token 数', msg.includes('250,000'));
  test('continuation 有目标', msg.includes('500,000'));
  test('continuation 有 keep working', msg.includes('Keep working'));
}

// ============================================================
// Test 13: getBudgetContinuationMessage 边界
// ============================================================
{
  const msg = getBudgetContinuationMessage(0, 0, 100_000);
  test('0% continuation', msg.includes('0%'));
  const msg2 = getBudgetContinuationMessage(99, 990_000, 1_000_000);
  test('99% continuation', msg2.includes('99%'));
}

// ============================================================
// Test 14: parseTokenBudget 大小写不敏感
// ============================================================
{
  test('+500K 大写', parseTokenBudget('+500K') === 500_000);
  test('use 2m TOKENS', parseTokenBudget('use 2m TOKENS') === 2_000_000);
  test('SPEND 1K tokens', parseTokenBudget('SPEND 1K tokens') === 1_000);
}

// ============================================================
// Test 15: parseTokenBudget 小数
// ============================================================
{
  test('+2.5k', parseTokenBudget('+2.5k') === 2_500);
  test('+0.1m', parseTokenBudget('+0.1m') === 100_000);
}

// ============================================================
// 汇总
// ============================================================
console.log(`\nToken budget tests: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
